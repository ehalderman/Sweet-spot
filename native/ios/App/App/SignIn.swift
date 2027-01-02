// © 2026 Erwin Halderman. All rights reserved. Please don't copy or reuse this code.
import AuthenticationServices
import Capacitor
import CryptoKit

/// Continue with Apple and Continue with Google, with the iPhone's own sheets.
/// Both give back an id token: a signed note with the email address, which auth.js hands to Supabase.
/// No Google software is added and there is no secret in the app: Google's sign-in for apps works with a one-time code check (PKCE).
@objc(SignInPlugin)
class SignInPlugin: CAPPlugin, CAPBridgedPlugin {
    let identifier = "SignInPlugin"
    let jsName = "SignIn"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "apple", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "google", returnType: CAPPluginReturnPromise)
    ]
    private var appleCall: CAPPluginCall?
    private var session: ASWebAuthenticationSession?

    @objc func apple(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard self.appleCall == nil else { return call.reject("canceled") }
            self.appleCall = call
            let request = ASAuthorizationAppleIDProvider().createRequest()
            request.requestedScopes = [.email]
            request.nonce = call.getString("nonce").map(self.scrambled)
            let controller = ASAuthorizationController(authorizationRequests: [request])
            controller.delegate = self
            controller.presentationContextProvider = self
            controller.performRequests()
        }
    }

    @objc func google(_ call: CAPPluginCall) {
        guard let client = call.getString("client"), let nonce = call.getString("nonce"), let state = call.getString("state"),
              client.hasSuffix(".apps.googleusercontent.com") else { return call.reject("Google is not set up") }
        // the app's own address at Google is its client id, back to front
        let scheme = "com.googleusercontent.apps." + client.replacingOccurrences(of: ".apps.googleusercontent.com", with: "")
        let redirect = scheme + ":/oauthredirect"
        let verifier = UUID().uuidString + UUID().uuidString
        let challenge = Data(SHA256.hash(data: Data(verifier.utf8))).base64EncodedString()
            .replacingOccurrences(of: "+", with: "-").replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "=", with: "")
        var page = URLComponents(string: "https://accounts.google.com/o/oauth2/v2/auth")!
        page.queryItems = [
            "client_id": client, "redirect_uri": redirect, "response_type": "code", "scope": "openid email",
            "code_challenge": challenge, "code_challenge_method": "S256", "nonce": scrambled(nonce), "state": state, "prompt": "select_account"
        ].map { URLQueryItem(name: $0.key, value: $0.value) }

        DispatchQueue.main.async {
            let session = ASWebAuthenticationSession(url: page.url!, callbackURLScheme: scheme) { url, error in
                self.session = nil
                if let error = error {
                    let closed = (error as? ASWebAuthenticationSessionError)?.code == .canceledLogin
                    return call.reject(closed ? "canceled" : error.localizedDescription)
                }
                let items = url.flatMap { URLComponents(url: $0, resolvingAgainstBaseURL: false)?.queryItems } ?? []
                let value = { (name: String) in items.first { $0.name == name }?.value }
                guard value("state") == state, let code = value("code") else { return call.reject(value("error") ?? "Google gave no answer") }
                self.exchange(["client_id": client, "code": code, "code_verifier": verifier, "grant_type": "authorization_code", "redirect_uri": redirect], call)
            }
            session.presentationContextProvider = self
            self.session = session
            if !session.start() {
                self.session = nil
                call.reject("Google could not be opened")
            }
        }
    }

    /// Apple and Google get the scrambled number, Supabase the real one
    private func scrambled(_ text: String) -> String {
        SHA256.hash(data: Data(text.utf8)).map { String(format: "%02x", $0) }.joined()
    }

    private func exchange(_ fields: [String: String], _ call: CAPPluginCall) {
        let plain = CharacterSet(charactersIn: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~")
        var request = URLRequest(url: URL(string: "https://oauth2.googleapis.com/token")!)
        request.httpMethod = "POST"
        request.setValue("application/x-www-form-urlencoded", forHTTPHeaderField: "Content-Type")
        request.httpBody = Data(fields.map { $0.key + "=" + ($0.value.addingPercentEncoding(withAllowedCharacters: plain) ?? "") }.joined(separator: "&").utf8)
        URLSession.shared.dataTask(with: request) { data, _, error in
            if error != nil { return call.reject("network") }
            let json = data.flatMap { try? JSONSerialization.jsonObject(with: $0) } as? [String: Any]
            guard let token = json?["id_token"] as? String else { return call.reject("Google did not confirm the login. Try again.") }
            call.resolve(["token": token])
        }.resume()
    }

    private func finishApple(_ done: (CAPPluginCall) -> Void) {
        if let call = appleCall { done(call) }
        appleCall = nil
    }
}

extension SignInPlugin: ASAuthorizationControllerDelegate {
    func authorizationController(controller: ASAuthorizationController, didCompleteWithAuthorization authorization: ASAuthorization) {
        let credential = authorization.credential as? ASAuthorizationAppleIDCredential
        let token = credential?.identityToken.flatMap { String(data: $0, encoding: .utf8) }
        finishApple { call in
            if let token = token { call.resolve(["token": token]) } else { call.reject("Apple gave no answer") }
        }
    }

    func authorizationController(controller: ASAuthorizationController, didCompleteWithError error: Error) {
        let closed = (error as? ASAuthorizationError)?.code == .canceled
        finishApple { $0.reject(closed ? "canceled" : "Apple could not log you in. Try again.") }
    }
}

extension SignInPlugin: ASAuthorizationControllerPresentationContextProviding, ASWebAuthenticationPresentationContextProviding {
    func presentationAnchor(for controller: ASAuthorizationController) -> ASPresentationAnchor { bridge?.viewController?.view.window ?? ASPresentationAnchor() }
    func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor { bridge?.viewController?.view.window ?? ASPresentationAnchor() }
}
