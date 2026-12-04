import Cocoa
import Foundation
import UserNotifications
import WebKit

final class AppDelegate: NSObject, NSApplicationDelegate {
    private var window: NSWindow?
    private var server: Process?
    private let timerAlerts = TimerAlerts()

    func applicationDidFinishLaunching(_ notification: Notification) {
        guard let webDirectory = Bundle.main.resourceURL?.appendingPathComponent("web") else {
            showError("Little Pause could not find its bundled files.")
            return
        }

        let httpServer = Process()
        let readiness = Pipe()
        httpServer.executableURL = URL(fileURLWithPath: "/usr/bin/python3")
        httpServer.currentDirectoryURL = webDirectory
        httpServer.standardOutput = readiness
        httpServer.arguments = ["-u", "-c", """
        from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

        with ThreadingHTTPServer(("127.0.0.1", 8765), SimpleHTTPRequestHandler) as server:
            print("ready")
            server.serve_forever()
        """]
        do {
            try httpServer.run()
        } catch {
            showError("Unable to start Little Pause: \(error.localizedDescription)")
            return
        }
        server = httpServer

        readiness.fileHandleForReading.readabilityHandler = { [weak self] handle in
            let ready = !handle.availableData.isEmpty
            handle.readabilityHandler = nil
            DispatchQueue.main.async {
                if ready {
                    self?.openWindow()
                } else {
                    self?.showError("Little Pause could not start its local server. Close any other copy of Little Pause and try again.")
                }
            }
        }
    }

    private func openWindow() {
        let configuration = WKWebViewConfiguration()
        configuration.userContentController.add(timerAlerts, name: "timerAlerts")
        let webView = WKWebView(frame: .zero, configuration: configuration)
        timerAlerts.webView = webView
        webView.autoresizingMask = [.width, .height]
        webView.load(URLRequest(url: URL(string: "http://127.0.0.1:8765/index.html")!))

        let newWindow = NSWindow(
            contentRect: NSRect(x: 0, y: 0, width: 1280, height: 800),
            styleMask: [.titled, .closable, .miniaturizable, .resizable],
            backing: .buffered,
            defer: false
        )
        newWindow.title = "Little Pause"
        newWindow.collectionBehavior.insert(.fullScreenPrimary)
        newWindow.center()
        newWindow.contentView = webView
        newWindow.makeKeyAndOrderFront(nil)
        window = newWindow
    }

    @objc func showSettings(_ sender: Any?) {
        guard let webView = window?.contentView as? WKWebView else { return }
        webView.evaluateJavaScript("window.dispatchEvent(new Event('little-pause:settings'))")
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool {
        return true
    }

    func applicationWillTerminate(_ notification: Notification) {
        if let server, server.isRunning {
            server.terminate()
        }
    }

    private func showError(_ message: String) {
        NSAlert(error: NSError(domain: "Little Pause", code: 1, userInfo: [
            NSLocalizedDescriptionKey: message
        ])).runModal()
        NSApplication.shared.terminate(nil)
    }
}

private extension NSMenu {
    func addSubmenu(_ title: String) -> NSMenu {
        let item = NSMenuItem(title: title, action: nil, keyEquivalent: "")
        let menu = NSMenu(title: title)
        item.submenu = menu
        addItem(item)
        return menu
    }

    func addCommand(
        _ title: String,
        _ action: Selector,
        key: String = "",
        modifiers: NSEvent.ModifierFlags = [.command],
        target: AnyObject? = nil
    ) {
        let item = NSMenuItem(title: title, action: action, keyEquivalent: key)
        item.keyEquivalentModifierMask = modifiers
        item.target = target
        addItem(item)
    }
}

private func installMenus(for application: NSApplication, delegate: AppDelegate) {
    let menuBar = NSMenu()
    let appMenu = menuBar.addSubmenu("Little Pause")
    appMenu.addCommand("About Little Pause", #selector(NSApplication.orderFrontStandardAboutPanel(_:)), target: application)
    appMenu.addItem(.separator())
    appMenu.addCommand("Settings…", #selector(AppDelegate.showSettings(_:)), key: ",", target: delegate)
    appMenu.addItem(.separator())
    application.servicesMenu = appMenu.addSubmenu("Services")
    appMenu.addItem(.separator())
    appMenu.addCommand("Hide Little Pause", #selector(NSApplication.hide(_:)), key: "h", target: application)
    appMenu.addCommand("Hide Others", #selector(NSApplication.hideOtherApplications(_:)), key: "h", modifiers: [.command, .option], target: application)
    appMenu.addCommand("Show All", #selector(NSApplication.unhideAllApplications(_:)), target: application)
    appMenu.addItem(.separator())
    appMenu.addCommand("Quit Little Pause", #selector(NSApplication.terminate(_:)), key: "q", target: application)

    let fileMenu = menuBar.addSubmenu("File")
    fileMenu.addCommand("Close Window", #selector(NSWindow.performClose(_:)), key: "w")

    let editMenu = menuBar.addSubmenu("Edit")
    editMenu.addCommand("Undo", NSSelectorFromString("undo:"), key: "z")
    editMenu.addCommand("Redo", NSSelectorFromString("redo:"), key: "z", modifiers: [.command, .shift])
    editMenu.addItem(.separator())
    editMenu.addCommand("Cut", #selector(NSText.cut(_:)), key: "x")
    editMenu.addCommand("Copy", #selector(NSText.copy(_:)), key: "c")
    editMenu.addCommand("Paste", #selector(NSText.paste(_:)), key: "v")
    editMenu.addCommand("Select All", #selector(NSText.selectAll(_:)), key: "a")

    let viewMenu = menuBar.addSubmenu("View")
    viewMenu.addCommand("Toggle Full Screen", #selector(NSWindow.toggleFullScreen(_:)), key: "f", modifiers: [.command, .control])

    let windowMenu = menuBar.addSubmenu("Window")
    windowMenu.addCommand("Minimize", #selector(NSWindow.performMiniaturize(_:)), key: "m")
    windowMenu.addCommand("Zoom", #selector(NSWindow.performZoom(_:)))
    windowMenu.addItem(.separator())
    windowMenu.addCommand("Bring All to Front", #selector(NSApplication.arrangeInFront(_:)), target: application)
    application.windowsMenu = windowMenu
    application.mainMenu = menuBar
}

let application = NSApplication.shared
let delegate = AppDelegate()
application.delegate = delegate
application.setActivationPolicy(.regular)

installMenus(for: application, delegate: delegate)

application.activate(ignoringOtherApps: true)
application.run()
