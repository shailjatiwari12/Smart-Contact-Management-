# Smart Contact Management System (Spring Boot 3 + Java 17)

Complete MVC application built with **Java 17**, **Spring Boot 3.3.5**, **Spring MVC**, **Thymeleaf**, **Tailwind CSS**, **MySQL**, **Spring Data JPA / Hibernate**, and **Spring Security**.

---

## Package Architecture (`com.scm`)

| Package | Purpose | Key Classes |
| --- | --- | --- |
| `com.scm` | Application bootstrap | `SCMApplication` |
| `com.scm.config` | Security filter chain, BCrypt encoder, session policy | `SecurityConfig` |
| `com.scm.entities` | JPA entities mapped to MySQL tables | `User`, `Contact`, `Providers` |
| `com.scm.forms` | Form-backing DTOs with Jakarta Bean Validation | `UserForm`, `ContactForm`, `ContactSearchForm` |
| `com.scm.repositories` | Spring Data JPA interfaces with user-scoped queries | `UserRepository`, `ContactRepository` |
| `com.scm.services` | Business logic & Spring Security user loader | `UserService`, `UserServiceImpl`, `ContactService`, `ContactServiceImpl`, `SecurityCustomUserDetailService` |
| `com.scm.helpers` | Flash alerts, constants, session cleanup, exceptions | `Helper`, `Message`, `MessageType`, `SessionHelper`, `ResourceNotFoundException`, `GlobalExceptionHandler` |
| `com.scm.controllers` | MVC route handlers returning Thymeleaf views | `PageController`, `UserController`, `ContactController` |

---

## Prerequisites

1. **Java Development Kit (JDK) 17** (`java -version`)
2. **Apache Maven 3.9+** (`mvn -version`)
3. **MySQL Server 8.x** running locally on port `3306`

---

## Step 1: Configure MySQL Database

Start MySQL and create the database (Hibernate will also auto-create tables via `ddl-auto=update`):

```sql
CREATE DATABASE scm_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Set your database credentials via environment variables (do not commit passwords):

### macOS / Linux
```bash
export DB_URL="jdbc:mysql://localhost:3306/scm_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
export DB_USERNAME="root"
export DB_PASSWORD="your_mysql_password"
```

### Windows (PowerShell)
```powershell
$env:DB_URL="jdbc:mysql://localhost:3306/scm_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
```

---

## Step 2: Run in IntelliJ IDEA

1. Open IntelliJ IDEA and select **File → Open**, then choose this `spring-boot-scm` folder (the directory containing `pom.xml`).
2. Confirm Project SDK is set to **Java 17** (`File → Project Structure → Project SDK`).
3. Let Maven download dependencies automatically (or click the **Reload All Maven Projects** icon).
4. Open **Run → Edit Configurations...**, select `SCMApplication`, and add `DB_USERNAME` and `DB_PASSWORD` under **Environment variables**.
5. Click **Run** on `SCMApplication.java`.
6. Open `http://localhost:8080` in your browser.

---

## Step 3: Run in VS Code

1. Install **Extension Pack for Java** and **Spring Boot Extension Pack**.
2. Open the `spring-boot-scm` folder in VS Code.
3. Open the integrated terminal, export `DB_USERNAME` and `DB_PASSWORD`, and run:

```bash
mvn spring-boot:run
```

4. Visit `http://localhost:8080`.

---

## Verification Checklist

- Register a new user at `/register` and confirm duplicate emails are rejected cleanly.
- Sign in at `/login` and verify redirection to `/user/dashboard`.
- Add, view, edit, favourite, and delete contacts under `/user/contacts`.
- Search contacts by name only, email only, or both.
- Sign out via **Sign Out** and verify `/user/dashboard` redirects unauthenticated requests to `/login`.
- Confirm a second user account cannot view, edit, or delete another user's contacts.
