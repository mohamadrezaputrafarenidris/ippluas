package com.umkm.kasir.repository;

import com.umkm.kasir.model.Peran;
import com.umkm.kasir.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByUsername(String username);

    boolean existsByUsername(String username);

    List<User> findByPeranAndAktifTrue(Peran peran);

    List<User> findByPeranOrderByIdAsc(Peran peran);
}
