package com.scm.repositories;

import com.scm.entities.Contact;
import com.scm.entities.User;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

/**
 * Spring Data JPA repository for Contact entities.
 * Every query scopes results strictly to the owning User to prevent cross-user access.
 */
@Repository
public interface ContactRepository extends JpaRepository<Contact, String> {

    Page<Contact> findByUser(User user, Pageable pageable);

    Optional<Contact> findByIdAndUser(String id, User user);

    long countByUser(User user);

    long countByUserAndFavouriteTrue(User user);

    List<Contact> findTop5ByUserOrderByCreatedAtDesc(User user);

    @Query("SELECT c FROM Contact c WHERE c.user = :user AND (" +
           "LOWER(c.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(c.email) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<Contact> searchByNameOrEmail(@Param("user") User user,
                                      @Param("keyword") String keyword,
                                      Pageable pageable);

    Page<Contact> findByUserAndNameContainingIgnoreCase(User user, String name, Pageable pageable);

    Page<Contact> findByUserAndEmailContainingIgnoreCase(User user, String email, Pageable pageable);
}
