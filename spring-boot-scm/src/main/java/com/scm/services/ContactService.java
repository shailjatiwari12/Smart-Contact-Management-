package com.scm.services;

import com.scm.entities.Contact;
import com.scm.entities.User;
import java.util.List;
import org.springframework.data.domain.Page;

/**
 * Business logic interface for user-scoped Contact CRUD and search operations.
 */
public interface ContactService {

    Contact saveContact(Contact contact, User owner);

    Contact updateContact(String contactId, Contact updated, User owner);

    void deleteContact(String contactId, User owner);

    Contact getContactByIdAndUser(String contactId, User owner);

    Page<Contact> getContactsByUser(User owner, int page, int size, String sortBy, String direction);

    Page<Contact> searchContacts(User owner, String field, String keyword, int page, int size, String sortBy, String direction);

    long countByUser(User owner);

    long countFavouritesByUser(User owner);

    List<Contact> getRecentContacts(User owner);
}
