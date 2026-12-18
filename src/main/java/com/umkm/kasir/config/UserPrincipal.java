package com.umkm.kasir.config;

import com.umkm.kasir.AturanBisnis;
import com.umkm.kasir.model.Peran;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

/**
 * Identitas pengguna yang sudah terautentikasi lewat JWT.
 */
public class UserPrincipal implements UserDetails {

    private final Long id;
    private final String username;
    private final String nama;
    private final Peran peran;

    public UserPrincipal(Long id, String username, String nama, Peran peran) {
        this.id = id;
        this.username = username;
        this.nama = nama;
        this.peran = peran;
    }

    public Long getId() {
        return id;
    }

    public String getNama() {
        return nama;
    }

    public Peran getPeran() {
        return peran;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority(AturanBisnis.PREFIX_ROLE + peran.name()));
    }

    @Override
    public String getPassword() {
        return null;
    }

    @Override
    public String getUsername() {
        return username;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }
}
