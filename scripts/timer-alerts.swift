import Foundation
import UserNotifications
import WebKit

final class TimerAlerts: NSObject, WKScriptMessageHandler, UNUserNotificationCenterDelegate {
    weak var webView: WKWebView?
    private let requestID = "little-pause.timer"
    private var deadline: Date?
    private var revision = 0

    private lazy var center: UNUserNotificationCenter = {
        let center = UNUserNotificationCenter.current()
        center.delegate = self
        return center
    }()

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        let origin = message.frameInfo.securityOrigin
        guard message.frameInfo.isMainFrame, origin.protocol == "http",
              origin.host == "127.0.0.1", origin.port == 8765,
              let payload = message.body as? [String: Any],
              let action = payload["action"] as? String else { return }

        switch action {
        case "authorize":
            center.requestAuthorization(options: [.alert]) { [weak self] granted, error in
                DispatchQueue.main.async {
                    self?.report(error == nil && granted ? "enabled" : "denied")
                }
            }
        case "sync":
            sync(payload)
        default:
            break
        }
    }

    private func sync(_ payload: [String: Any]) {
        revision += 1
        let syncRevision = revision
        guard payload["enabled"] as? Bool == true else {
            cancel()
            return
        }
        guard let milliseconds = payload["deadline"] as? Double,
              milliseconds.isFinite else {
            // A naturally completed timer can reach the UI before macOS shows its banner.
            if payload["status"] as? String != "complete", deadline.map({ $0 > Date() }) ?? true {
                cancel()
            }
            return
        }

        let finish = Date(timeIntervalSince1970: milliseconds / 1000)
        guard finish.timeIntervalSinceNow > 0,
              finish.timeIntervalSinceNow <= (100 * 60 * 60) + 1 else { return }
        deadline = finish
        let isBreak = payload["kind"] as? String == "break"
        let task = String((payload["taskLabel"] as? String ?? "").prefix(80))
        center.getNotificationSettings { [weak self] settings in
            let authorized = settings.authorizationStatus == .authorized || settings.authorizationStatus == .provisional
            DispatchQueue.main.async {
                guard let self, self.revision == syncRevision else { return }
                guard authorized else {
                    self.cancel()
                    self.report("denied")
                    return
                }
                self.schedule(finish, isBreak: isBreak, task: task)
            }
        }
    }

    private func cancel() {
        deadline = nil
        center.removePendingNotificationRequests(withIdentifiers: [requestID])
    }

    private func schedule(_ finish: Date, isBreak: Bool, task: String) {
        let content = UNMutableNotificationContent()
        content.title = isBreak ? "Break finished" : "Focus finished"
        content.body = !isBreak && !task.isEmpty ? task : (isBreak ? "Ready for another focus session?" : "Time for a little pause.")
        let trigger = UNTimeIntervalNotificationTrigger(timeInterval: max(0.1, finish.timeIntervalSinceNow), repeats: false)
        let request = UNNotificationRequest(identifier: requestID, content: content, trigger: trigger)
        center.add(request) { [weak self] error in
            if error != nil {
                DispatchQueue.main.async { self?.report("failed") }
            }
        }
    }

    private func report(_ status: String) {
        webView?.evaluateJavaScript("window.dispatchEvent(new CustomEvent('little-pause:notifications', {detail:'\(status)'}))")
    }

    func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        willPresent notification: UNNotification,
        withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void
    ) {
        completionHandler([.banner, .list])
    }
}
