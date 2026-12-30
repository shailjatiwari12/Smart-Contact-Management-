package com.scm.controllers;

import com.scm.entities.Contact;
import com.scm.entities.User;
import com.scm.forms.ContactForm;
import com.scm.forms.ContactSearchForm;
import com.scm.helpers.Helper;
import com.scm.helpers.Message;
import com.scm.helpers.MessageType;
import com.scm.services.ContactService;
import com.scm.services.UserService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import java.security.Principal;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;

/**
 * Full MVC CRUD controller for user-scoped contacts under /user/contacts.
 */
@Controller
@RequestMapping("/user/contacts")
public class ContactController {

    private final ContactService contactService;
    private final UserService userService;

    public ContactController(ContactService contactService, UserService userService) {
        this.contactService = contactService;
        this.userService = userService;
    }

    @ModelAttribute
    public void addLoggedInUser(Model model, Principal principal) {
        if (principal != null) {
            model.addAttribute("loggedInUser", userService.getUserByEmail(principal.getName()));
        }
    }

    @GetMapping
    public String listContacts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "" + Helper.DEFAULT_PAGE_SIZE) int size,
            @RequestParam(defaultValue = "name") String sortBy,
            @RequestParam(defaultValue = "asc") String direction,
            Model model,
            Principal principal) {
        User owner = userService.getUserByEmail(principal.getName());
        Page<Contact> contactPage = contactService.getContactsByUser(owner, page, size, sortBy, direction);

        model.addAttribute("contactPage", contactPage);
        model.addAttribute("pageSize", size);
        model.addAttribute("searchForm", new ContactSearchForm());
        model.addAttribute("activeNav", "contacts");
        return "user/contacts";
    }

    @GetMapping("/add")
    public String addContactView(Model model) {
        model.addAttribute("contactForm", new ContactForm());
        model.addAttribute("activeNav", "add");
        return "user/add_contact";
    }

    @PostMapping("/add")
    public String saveContact(@Valid @ModelAttribute("contactForm") ContactForm contactForm,
                              BindingResult bindingResult,
                              Principal principal,
                              HttpSession session,
                              Model model) {
        if (bindingResult.hasErrors()) {
            model.addAttribute("activeNav", "add");
            return "user/add_contact";
        }

        User owner = userService.getUserByEmail(principal.getName());
        Contact contact = new Contact();
        contact.setName(contactForm.getName());
        contact.setEmail(contactForm.getEmail());
        contact.setPhoneNumber(contactForm.getPhoneNumber());
        contact.setAddress(contactForm.getAddress());
        contact.setDescription(contactForm.getDescription());
        contact.setFavourite(contactForm.isFavourite());

        contactService.saveContact(contact, owner);
        session.setAttribute("message", new Message("Contact added successfully.", MessageType.GREEN));
        return "redirect:/user/contacts";
    }

    @GetMapping("/view/{contactId}")
    public String viewContact(@PathVariable String contactId, Model model, Principal principal) {
        User owner = userService.getUserByEmail(principal.getName());
        Contact contact = contactService.getContactByIdAndUser(contactId, owner);
        model.addAttribute("contact", contact);
        model.addAttribute("activeNav", "contacts");
        return "user/view_contact";
    }

    @GetMapping("/edit/{contactId}")
    public String editContactView(@PathVariable String contactId, Model model, Principal principal) {
        User owner = userService.getUserByEmail(principal.getName());
        Contact contact = contactService.getContactByIdAndUser(contactId, owner);

        ContactForm form = new ContactForm();
        form.setName(contact.getName());
        form.setEmail(contact.getEmail());
        form.setPhoneNumber(contact.getPhoneNumber());
        form.setAddress(contact.getAddress());
        form.setDescription(contact.getDescription());
        form.setFavourite(contact.isFavourite());

        model.addAttribute("contactForm", form);
        model.addAttribute("contactId", contactId);
        model.addAttribute("activeNav", "contacts");
        return "user/edit_contact";
    }

    @PostMapping("/update/{contactId}")
    public String updateContact(@PathVariable String contactId,
                                @Valid @ModelAttribute("contactForm") ContactForm contactForm,
                                BindingResult bindingResult,
                                Principal principal,
                                HttpSession session,
                                Model model) {
        if (bindingResult.hasErrors()) {
            model.addAttribute("contactId", contactId);
            model.addAttribute("activeNav", "contacts");
            return "user/edit_contact";
        }

        User owner = userService.getUserByEmail(principal.getName());
        Contact updated = new Contact();
        updated.setName(contactForm.getName());
        updated.setEmail(contactForm.getEmail());
        updated.setPhoneNumber(contactForm.getPhoneNumber());
        updated.setAddress(contactForm.getAddress());
        updated.setDescription(contactForm.getDescription());
        updated.setFavourite(contactForm.isFavourite());

        contactService.updateContact(contactId, updated, owner);
        session.setAttribute("message", new Message("Contact updated successfully.", MessageType.GREEN));
        return "redirect:/user/contacts/view/" + contactId;
    }

    @PostMapping("/delete/{contactId}")
    public String deleteContact(@PathVariable String contactId,
                                Principal principal,
                                HttpSession session) {
        User owner = userService.getUserByEmail(principal.getName());
        contactService.deleteContact(contactId, owner);
        session.setAttribute("message", new Message("Contact deleted.", MessageType.YELLOW));
        return "redirect:/user/contacts";
    }

    @GetMapping("/search")
    public String searchContacts(@ModelAttribute("searchForm") ContactSearchForm searchForm,
                                 @RequestParam(defaultValue = "0") int page,
                                 @RequestParam(defaultValue = "" + Helper.DEFAULT_PAGE_SIZE) int size,
                                 @RequestParam(defaultValue = "name") String sortBy,
                                 @RequestParam(defaultValue = "asc") String direction,
                                 Model model,
                                 Principal principal) {
        User owner = userService.getUserByEmail(principal.getName());
        Page<Contact> contactPage = contactService.searchContacts(
            owner, searchForm.getField(), searchForm.getValue(), page, size, sortBy, direction
        );

        model.addAttribute("contactPage", contactPage);
        model.addAttribute("pageSize", size);
        model.addAttribute("searchForm", searchForm);
        model.addAttribute("activeNav", "contacts");
        return "user/search";
    }
}
