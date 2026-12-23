import UIKit
import WebKit

/// Equivalente iOS do MainActivity Android:
/// - o jogo roda dos assets locais embutidos (pasta www/, cópia de ../site);
/// - /api/ sempre vai para a rede (https://perguntados-dbv-dsa.pages.dev);
/// - links externos abrem no Safari; sem barra de navegação.
///
/// Diferença imposta pelo iOS: o WKWebView não permite interceptar requests
/// https (não existe shouldInterceptRequest). Por isso a página é carregada
/// num scheme próprio (perguntados://app/...) servido pelo
/// LocalSchemeHandler a partir do bundle, espelhando os mesmos caminhos do
/// site. Como o corpo de POSTs via fetch não é entregue de forma confiável
/// ao WKURLSchemeHandler, um script injetado desvia fetch('/api/...') para
/// o ApiProxyHandler nativo, que faz a chamada https de verdade.
enum AppConfig {
    static let scheme = "perguntados"
    static let siteHost = "perguntados-dbv-dsa.pages.dev"
    static let apiBase = "https://perguntados-dbv-dsa.pages.dev"
    static let homeURL = URL(string: "perguntados://app/index.html")!
}

final class ViewController: UIViewController, WKNavigationDelegate, WKUIDelegate {
    private var webView: WKWebView!
    private let schemeHandler = LocalSchemeHandler()
    private let apiProxy = ApiProxyHandler()

    override func viewDidLoad() {
        super.viewDidLoad()
        // Mesmo verde do tema do site (theme-color #065844): aparece atrás
        // da safe area e enquanto a página carrega.
        view.backgroundColor = UIColor(red: 6 / 255, green: 88 / 255, blue: 68 / 255, alpha: 1)

        let configuration = WKWebViewConfiguration()
        configuration.setURLSchemeHandler(schemeHandler, forURLScheme: AppConfig.scheme)
        configuration.websiteDataStore = .default() // localStorage persistente
        configuration.defaultWebpagePreferences.allowsContentJavaScript = true
        configuration.allowsInlineMediaPlayback = true
        configuration.mediaTypesRequiringUserActionForPlayback = []
        configuration.userContentController.addUserScript(
            WKUserScript(source: Self.apiBridgeScript, injectionTime: .atDocumentStart, forMainFrameOnly: true)
        )
        configuration.userContentController.addScriptMessageHandler(
            apiProxy, contentWorld: .page, name: "apiProxy"
        )

        webView = WKWebView(frame: .zero, configuration: configuration)
        webView.navigationDelegate = self
        webView.uiDelegate = self
        webView.allowsBackForwardNavigationGestures = true
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.isOpaque = false
        webView.backgroundColor = view.backgroundColor
        webView.scrollView.backgroundColor = view.backgroundColor

        webView.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(webView)
        // Preso à safe area, como os insets do Android: nada fica atrás
        // do notch nem da barra de gestos.
        NSLayoutConstraint.activate([
            webView.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            webView.bottomAnchor.constraint(equalTo: view.safeAreaLayoutGuide.bottomAnchor),
            webView.leadingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.trailingAnchor),
        ])

        webView.load(URLRequest(url: AppConfig.homeURL))
    }

    // MARK: - Navegação

    func webView(
        _ webView: WKWebView,
        decidePolicyFor navigationAction: WKNavigationAction,
        decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
    ) {
        guard let url = navigationAction.request.url else {
            decisionHandler(.allow)
            return
        }
        switch url.scheme {
        case AppConfig.scheme, "about", "data", "blob":
            decisionHandler(.allow)
        case "http", "https":
            decisionHandler(.cancel)
            if url.host == AppConfig.siteHost, !url.path.hasPrefix("/api/") {
                // Link absoluto para o próprio site: serve a cópia local.
                var local = URLComponents()
                local.scheme = AppConfig.scheme
                local.host = "app"
                local.path = url.path.isEmpty ? "/index.html" : url.path
                local.query = url.query
                if let localURL = local.url {
                    webView.load(URLRequest(url: localURL))
                }
            } else {
                UIApplication.shared.open(url)
            }
        default:
            // mailto:, tel:, sms: e afins vão para o app do sistema.
            decisionHandler(.cancel)
            UIApplication.shared.open(url)
        }
    }

    /// window.open / target="_blank": externo vai ao Safari, interno
    /// carrega na mesma webview (não há abas nem barra de navegação).
    func webView(
        _ webView: WKWebView,
        createWebViewWith configuration: WKWebViewConfiguration,
        for navigationAction: WKNavigationAction,
        windowFeatures: WKWindowFeatures
    ) -> WKWebView? {
        if let url = navigationAction.request.url {
            if url.scheme == AppConfig.scheme {
                webView.load(navigationAction.request)
            } else if url.scheme == "http" || url.scheme == "https" {
                UIApplication.shared.open(url)
            }
        }
        return nil
    }

    // MARK: - alert/confirm/prompt do JavaScript (o jogo usa alert())

    func webView(
        _ webView: WKWebView,
        runJavaScriptAlertPanelWithMessage message: String,
        initiatedByFrame frame: WKFrameInfo,
        completionHandler: @escaping () -> Void
    ) {
        let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler() })
        present(alert, animated: true)
    }

    func webView(
        _ webView: WKWebView,
        runJavaScriptConfirmPanelWithMessage message: String,
        initiatedByFrame frame: WKFrameInfo,
        completionHandler: @escaping (Bool) -> Void
    ) {
        let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "Cancelar", style: .cancel) { _ in completionHandler(false) })
        alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(true) })
        present(alert, animated: true)
    }

    func webView(
        _ webView: WKWebView,
        runJavaScriptTextInputPanelWithPrompt prompt: String,
        defaultText: String?,
        initiatedByFrame frame: WKFrameInfo,
        completionHandler: @escaping (String?) -> Void
    ) {
        let alert = UIAlertController(title: nil, message: prompt, preferredStyle: .alert)
        alert.addTextField { $0.text = defaultText }
        alert.addAction(UIAlertAction(title: "Cancelar", style: .cancel) { _ in completionHandler(nil) })
        alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in
            completionHandler(alert.textFields?.first?.text)
        })
        present(alert, animated: true)
    }

    /// Desvia fetch('/api/...') para o lado nativo (ver ApiProxyHandler).
    /// O resto do fetch continua o original. Sem service worker no app:
    /// os assets já são locais e o sw.js nem entra no bundle.
    private static let apiBridgeScript = """
    (function () {
      if (window.__dbvApiBridge) return;
      window.__dbvApiBridge = true;
      var originalFetch = window.fetch.bind(window);
      window.fetch = async function (input, init) {
        var url;
        try {
          var raw = typeof input === 'string' ? input : (input && input.url) ? input.url : String(input);
          url = new URL(raw, location.href);
        } catch (e) {
          return originalFetch(input, init);
        }
        if (url.pathname.indexOf('/api/') !== 0) return originalFetch(input, init);
        var method = ((init && init.method) || (typeof input !== 'string' && input.method) || 'GET').toUpperCase();
        var body = init ? init.body : undefined;
        if (body !== undefined && body !== null && typeof body !== 'string') {
          return originalFetch(input, init);
        }
        var headers = {};
        var h = (init && init.headers) || (typeof input !== 'string' ? input.headers : undefined);
        if (h) {
          if (typeof h.forEach === 'function' && typeof h.get === 'function') {
            h.forEach(function (v, k) { headers[k] = v; });
          } else if (Array.isArray(h)) {
            h.forEach(function (p) { headers[p[0]] = p[1]; });
          } else {
            Object.keys(h).forEach(function (k) { headers[k] = h[k]; });
          }
        }
        var signal = init ? init.signal : undefined;
        if (signal && signal.aborted) throw new DOMException('Aborted', 'AbortError');
        var call = window.webkit.messageHandlers.apiProxy.postMessage({
          path: url.pathname + url.search,
          method: method,
          headers: headers,
          body: body || null
        });
        var result;
        try {
          if (signal) {
            result = await Promise.race([
              call,
              new Promise(function (_, reject) {
                signal.addEventListener('abort', function () {
                  reject(new DOMException('Aborted', 'AbortError'));
                }, { once: true });
              })
            ]);
          } else {
            result = await call;
          }
        } catch (e) {
          if (e && e.name === 'AbortError') throw e;
          throw new TypeError('Failed to fetch');
        }
        var responseBody = (result.status === 204 || result.status === 304) ? null : result.body;
        return new Response(responseBody, {
          status: result.status,
          headers: { 'Content-Type': 'application/json' }
        });
      };
      try {
        if (navigator.serviceWorker) {
          navigator.serviceWorker.register = function () { return Promise.resolve(); };
        }
      } catch (e) {}
    })();
    """
}

/// Serve os arquivos de www/ (embutidos no bundle) para perguntados://app/...
/// e faz proxy de rede para /api/... (caminho de reserva; o fetch do jogo
/// passa pelo ApiProxyHandler, que preserva o corpo do POST).
final class LocalSchemeHandler: NSObject, WKURLSchemeHandler {
    private var tasks: [ObjectIdentifier: URLSessionDataTask] = [:]
    private var stopped: Set<ObjectIdentifier> = []

    func webView(_ webView: WKWebView, start urlSchemeTask: WKURLSchemeTask) {
        guard let url = urlSchemeTask.request.url else {
            urlSchemeTask.didFailWithError(URLError(.badURL))
            return
        }
        if url.path.hasPrefix("/api/") {
            proxyToNetwork(urlSchemeTask, url: url)
        } else {
            serveLocalFile(urlSchemeTask, url: url)
        }
    }

    func webView(_ webView: WKWebView, stop urlSchemeTask: WKURLSchemeTask) {
        let id = ObjectIdentifier(urlSchemeTask)
        stopped.insert(id)
        tasks[id]?.cancel()
        tasks[id] = nil
    }

    private func serveLocalFile(_ task: WKURLSchemeTask, url: URL) {
        let path = (url.path.isEmpty || url.path == "/") ? "/index.html" : url.path
        guard let www = Bundle.main.url(forResource: "www", withExtension: nil) else {
            respond(task, url: url, status: 500, mime: "text/plain", data: Data("www ausente".utf8))
            return
        }
        var fileURL = www.appendingPathComponent(String(path.dropFirst())).standardizedFileURL
        // Nunca sair de www/ (path traversal).
        guard fileURL.path.hasPrefix(www.standardizedFileURL.path) else {
            respond(task, url: url, status: 403, mime: "text/plain", data: Data())
            return
        }
        var isDirectory: ObjCBool = false
        if FileManager.default.fileExists(atPath: fileURL.path, isDirectory: &isDirectory),
           isDirectory.boolValue {
            fileURL = fileURL.appendingPathComponent("index.html")
        }
        guard let data = try? Data(contentsOf: fileURL) else {
            respond(task, url: url, status: 404, mime: "text/plain", data: Data("não encontrado".utf8))
            return
        }
        respond(task, url: url, status: 200, mime: Self.mimeType(for: fileURL.pathExtension), data: data)
    }

    private func proxyToNetwork(_ task: WKURLSchemeTask, url: URL) {
        var components = URLComponents()
        components.scheme = "https"
        components.host = AppConfig.siteHost
        components.path = url.path
        components.query = url.query
        guard let remoteURL = components.url else {
            task.didFailWithError(URLError(.badURL))
            return
        }
        var request = URLRequest(url: remoteURL, timeoutInterval: 12)
        request.httpMethod = task.request.httpMethod ?? "GET"
        request.httpBody = task.request.httpBody
        for (field, value) in task.request.allHTTPHeaderFields ?? [:] where field.lowercased() != "host" {
            request.setValue(value, forHTTPHeaderField: field)
        }
        let id = ObjectIdentifier(task)
        let dataTask = URLSession.shared.dataTask(with: request) { [weak self] data, response, error in
            DispatchQueue.main.async {
                guard let self, !self.stopped.contains(id) else { return }
                self.tasks[id] = nil
                if let error {
                    task.didFailWithError(error)
                    return
                }
                let status = (response as? HTTPURLResponse)?.statusCode ?? 200
                let mime = response?.mimeType ?? "application/json"
                self.respond(task, url: url, status: status, mime: mime, data: data ?? Data())
            }
        }
        tasks[id] = dataTask
        dataTask.resume()
    }

    private func respond(_ task: WKURLSchemeTask, url: URL, status: Int, mime: String, data: Data) {
        let response = HTTPURLResponse(
            url: url,
            statusCode: status,
            httpVersion: "HTTP/1.1",
            headerFields: [
                "Content-Type": mime,
                "Content-Length": "\(data.count)",
                "Cache-Control": "no-store",
            ]
        )!
        task.didReceive(response)
        task.didReceive(data)
        task.didFinish()
    }

    private static func mimeType(for pathExtension: String) -> String {
        switch pathExtension.lowercased() {
        case "html", "htm": return "text/html; charset=utf-8"
        case "js", "mjs": return "text/javascript; charset=utf-8"
        case "css": return "text/css; charset=utf-8"
        case "json": return "application/json; charset=utf-8"
        case "webmanifest": return "application/manifest+json; charset=utf-8"
        case "png": return "image/png"
        case "jpg", "jpeg": return "image/jpeg"
        case "gif": return "image/gif"
        case "svg": return "image/svg+xml"
        case "ico": return "image/x-icon"
        case "txt": return "text/plain; charset=utf-8"
        case "woff": return "font/woff"
        case "woff2": return "font/woff2"
        case "mp3": return "audio/mpeg"
        case "mp4": return "video/mp4"
        default: return "application/octet-stream"
        }
    }
}

/// Recebe fetch('/api/...') do JavaScript e executa a chamada https real,
/// devolvendo {status, body}. Só aceita caminhos /api/ do próprio site.
final class ApiProxyHandler: NSObject, WKScriptMessageHandlerWithReply {
    func userContentController(
        _ userContentController: WKUserContentController,
        didReceive message: WKScriptMessage,
        replyHandler: @escaping (Any?, String?) -> Void
    ) {
        guard let payload = message.body as? [String: Any],
              let path = payload["path"] as? String,
              path.hasPrefix("/api/"),
              let url = URL(string: AppConfig.apiBase + path) else {
            replyHandler(nil, "caminho inválido")
            return
        }
        var request = URLRequest(url: url, timeoutInterval: 12)
        request.httpMethod = (payload["method"] as? String) ?? "GET"
        if let headers = payload["headers"] as? [String: String] {
            for (field, value) in headers where field.lowercased() != "host" {
                request.setValue(value, forHTTPHeaderField: field)
            }
        }
        if let body = payload["body"] as? String {
            request.httpBody = Data(body.utf8)
        }
        URLSession.shared.dataTask(with: request) { data, response, error in
            DispatchQueue.main.async {
                if error != nil {
                    replyHandler(nil, "sem rede")
                    return
                }
                let status = (response as? HTTPURLResponse)?.statusCode ?? 0
                let text = data.map { String(decoding: $0, as: UTF8.self) } ?? ""
                replyHandler(["status": status, "body": text], nil)
            }
        }.resume()
    }
}
