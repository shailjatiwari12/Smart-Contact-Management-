package com.scm.helpers;

import jakarta.servlet.http.HttpSession;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

/**
 * Removes one-time flash messages from the HTTP session right after rendering in Thymeleaf.
 */
@Component("sessionHelper")
public class SessionHelper {

    public void removeMessage() {
        try {
            ServletRequestAttributes attrs =
                (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attrs != null) {
                HttpSession session = attrs.getRequest().getSession(false);
                if (session != null) {
                    session.removeAttribute("message");
                }
            }
        } catch (Exception ignored) {
            // Safe no-op if no active web request context exists.
        }
    }
}
