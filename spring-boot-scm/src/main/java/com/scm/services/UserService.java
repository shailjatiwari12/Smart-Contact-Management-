package com.scm.services;

import com.scm.entities.User;
import java.util.Optional;

/**
 * Business logic interface for managing User accounts.
 */
public interface UserService {

    User saveUser(User user);

    Optional<User> getUserById(String id);

    User getUserByEmail(String email);

    boolean isEmailRegistered(String email);
}
