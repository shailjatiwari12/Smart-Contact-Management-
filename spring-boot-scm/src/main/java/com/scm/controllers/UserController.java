package com.scm.controllers;

import com.scm.entities.User;
import com.scm.services.ContactService;
import com.scm.services.UserService;
import java.security.Principal;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.RequestMapping;

/**
 * Handles authenticated user views: Dashboard overview and Profile page.
 */
@Controller
@RequestMapping("/user")
public class UserController {

    private final UserService userService;
    private final ContactService contactService;

    public UserController(UserService userService, ContactService contactService) {
        this.userService = userService;
        this.contactService = contactService;
    }

    @ModelAttribute
    public void addLoggedInUser(Model model, Principal principal) {
        if (principal != null) {
            User user = userService.getUserByEmail(principal.getName());
            model.addAttribute("loggedInUser", user);
        }
    }

    @GetMapping("/dashboard")
    public String dashboard(Model model, Principal principal) {
        User user = userService.getUserByEmail(principal.getName());
        model.addAttribute("totalContacts", contactService.countByUser(user));
        model.addAttribute("favouriteContacts", contactService.countFavouritesByUser(user));
        model.addAttribute("recentContacts", contactService.getRecentContacts(user));
        model.addAttribute("activeNav", "dashboard");
        return "user/dashboard";
    }

    @GetMapping("/profile")
    public String profile(Model model) {
        model.addAttribute("activeNav", "profile");
        return "user/profile";
    }
}
