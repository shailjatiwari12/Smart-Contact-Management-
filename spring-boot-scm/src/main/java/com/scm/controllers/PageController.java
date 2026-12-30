package com.scm.controllers;

import com.scm.entities.User;
import com.scm.forms.UserForm;
import com.scm.helpers.Message;
import com.scm.helpers.MessageType;
import com.scm.services.UserService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;

/**
 * Handles public pages: Home landing page, Login, and User Registration.
 */
@Controller
public class PageController {

    private final UserService userService;

    public PageController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping({"/", "/home"})
    public String home(Authentication authentication) {
        if (authentication != null && authentication.isAuthenticated()) {
            return "redirect:/user/dashboard";
        }
        return "home";
    }

    @GetMapping("/login")
    public String login(Authentication authentication) {
        if (authentication != null && authentication.isAuthenticated()) {
            return "redirect:/user/dashboard";
        }
        return "login";
    }

    @GetMapping("/register")
    public String register(Model model, Authentication authentication) {
        if (authentication != null && authentication.isAuthenticated()) {
            return "redirect:/user/dashboard";
        }
        model.addAttribute("userForm", new UserForm());
        return "register";
    }

    @PostMapping("/do-register")
    public String processRegister(@Valid @ModelAttribute("userForm") UserForm userForm,
                                  BindingResult bindingResult,
                                  HttpSession session) {
        if (bindingResult.hasErrors()) {
            return "register";
        }

        if (userService.isEmailRegistered(userForm.getEmail())) {
            bindingResult.rejectValue("email", "duplicate", "An account with this email already exists.");
            return "register";
        }

        User user = new User();
        user.setName(userForm.getName().trim());
        user.setEmail(userForm.getEmail().trim().toLowerCase());
        user.setPassword(userForm.getPassword());
        user.setPhoneNumber(userForm.getPhoneNumber() != null ? userForm.getPhoneNumber().trim() : null);
        user.setAbout(userForm.getAbout() != null ? userForm.getAbout().trim() : null);

        userService.saveUser(user);

        session.setAttribute("message",
            new Message("Account created successfully. Please sign in to continue.", MessageType.GREEN));
        return "redirect:/login";
    }
}
