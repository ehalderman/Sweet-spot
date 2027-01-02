import SwiftUI
import Capacitor

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        CupgradeViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

// Capacitor finds plugins from npm by itself; our own one is added here.
class CupgradeViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(SignInPlugin())
        #if DEBUG
        if ProcessInfo.processInfo.arguments.contains("-selftest") { Task { await selfTest() } }
        #endif
    }

    #if DEBUG
    /// Taps through the app on the pretend iPhone (.github/workflows/apps.yml): do links stay in the app, and does logging in come back to it?
    /// A browser on a computer can't show this, because only the iPhone app lives at capacitor://localhost. Not in the version people get.
    private func selfTest() async {
        let keepOpen = "window.__out=window.__out||[];window.open=u=>{__out.push(String(u))};"
        let state = "JSON.stringify({at:location.href,out:window.__out||[],text:document.body.innerText.replace(/\\s+/g,' ').slice(0,90)})"
        let steps: [(String, String)] = [
            ("start", ""),
            ("recipes", "document.querySelector('a.hb[href=\"#suggestions\"]').click()"),
            ("method", "document.querySelector('a[href^=\"#method-\"]').click()"),
            ("account", "location.hash='account'"),
            ("login page", "document.querySelector('#alogin').click()"),
            ("logged in", "window.fetch=async()=>new Response(JSON.stringify({access_token:'a',refresh_token:'r',expires_in:3600,user:{id:'u',email:'me@test.nl'}}));"
                + "document.querySelector('#username').value='me@test.nl';document.querySelector('#password').value='secret123';document.querySelector('#go').click()"),
            ("stock", "window.__out=[String(STOCKD||'no stock list')]")
        ]
        var lines: [String] = []
        for (name, script) in steps {
            try? await Task.sleep(nanoseconds: 8_000_000_000)
            var problem = ""
            do { _ = try await webView?.evaluateJavaScript("(()=>{\(keepOpen)\(script)})();0") } catch { problem = " PROBLEM \(error)" }
            try? await Task.sleep(nanoseconds: 4_000_000_000)
            let now = (try? await webView?.evaluateJavaScript(state)) as? String ?? "no answer"
            lines.append("\(name): \(now)\(problem)")
            let file = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("selftest.txt")
            try? lines.joined(separator: "\n").write(to: file, atomically: true, encoding: .utf8)
        }
    }
    #endif
}
