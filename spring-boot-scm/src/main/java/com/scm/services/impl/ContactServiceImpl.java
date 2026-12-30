package com.scm.services.impl;

import com.scm.entities.Contact;
import com.scm.entities.User;
import com.scm.helpers.ResourceNotFoundException;
import com.scm.repositories.ContactRepository;
import com.scm.services.ContactService;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * User-isolated ContactService implementation backed by Spring Data JPA.
 * Every read, update, delete, and search checks ownership against the authenticated User.
 */
@Service
@Transactional
public class ContactServiceImpl implements ContactService {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of("name", "email", "createdAt", "updatedAt");

    private final ContactRepository contactRepository;

    public ContactServiceImpl(ContactRepository contactRepository) {
        this.contactRepository = contactRepository;
    }

    @Override
    public Contact saveContact(Contact contact, User owner) {
        contact.setId(UUID.randomUUID().toString());
        contact.setUser(owner);
        contact.setEmail(contact.getEmail().trim().toLowerCase());
        contact.setName(contact.getName().trim());
        contact.setPhoneNumber(contact.getPhoneNumber().trim());
        return contactRepository.save(contact);
    }

    @Override
    public Contact updateContact(String contactId, Contact updated, User owner) {
        Contact existing = getContactByIdAndUser(contactId, owner);
        existing.setName(updated.getName().trim());
        existing.setEmail(updated.getEmail().trim().toLowerCase());
        existing.setPhoneNumber(updated.getPhoneNumber().trim());
        existing.setAddress(updated.getAddress() != null ? updated.getAddress().trim() : null);
        existing.setDescription(updated.getDescription() != null ? updated.getDescription().trim() : null);
        existing.setFavourite(updated.isFavourite());
        return contactRepository.save(existing);
    }

    @Override
    public void deleteContact(String contactId, User owner) {
        Contact existing = getContactByIdAndUser(contactId, owner);
        contactRepository.delete(existing);
    }

    @Override
    @Transactional(readOnly = true)
    public Contact getContactByIdAndUser(String contactId, User owner) {
        return contactRepository.findByIdAndUser(contactId, owner)
            .orElseThrow(() -> new ResourceNotFoundException("Contact not found or you do not have access to it."));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<Contact> getContactsByUser(User owner, int page, int size, String sortBy, String direction) {
        Pageable pageable = buildPageable(page, size, sortBy, direction);
        return contactRepository.findByUser(owner, pageable);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<Contact> searchContacts(User owner, String field, String keyword, int page, int size, String sortBy, String direction) {
        String cleanKeyword = keyword == null ? "" : keyword.trim();
        Pageable pageable = buildPageable(page, size, sortBy, direction);

        if (cleanKeyword.isEmpty()) {
            return contactRepository.findByUser(owner, pageable);
        }

        if ("name".equalsIgnoreCase(field)) {
            return contactRepository.findByUserAndNameContainingIgnoreCase(owner, cleanKeyword, pageable);
        }
        if ("email".equalsIgnoreCase(field)) {
            return contactRepository.findByUserAndEmailContainingIgnoreCase(owner, cleanKeyword, pageable);
        }
        return contactRepository.searchByNameOrEmail(owner, cleanKeyword, pageable);
    }

    @Override
    @Transactional(readOnly = true)
    public long countByUser(User owner) {
        return contactRepository.countByUser(owner);
    }

    @Override
    @Transactional(readOnly = true)
    public long countFavouritesByUser(User owner) {
        return contactRepository.countByUserAndFavouriteTrue(owner);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Contact> getRecentContacts(User owner) {
        return contactRepository.findTop5ByUserOrderByCreatedAtDesc(owner);
    }

    private Pageable buildPageable(int page, int size, String sortBy, String direction) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 50);
        String safeSort = ALLOWED_SORT_FIELDS.contains(sortBy) ? sortBy : "name";
        Sort sort = "desc".equalsIgnoreCase(direction)
            ? Sort.by(safeSort).descending()
            : Sort.by(safeSort).ascending();
        return PageRequest.of(safePage, safeSize, sort);
    }
}
