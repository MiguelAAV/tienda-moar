package com.example.pweb_backend.security;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Pruebas reales de Autorización RBAC y cabeceras HTTP contra SecurityConfig.java usando MockMvc.
 * Verifica CP21, CP45 y DEF-002 directamente sobre la cadena de filtros de Spring Security.
 */
@SpringBootTest
@AutoConfigureMockMvc
class RoleAuthorizationTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    @DisplayName("CP45-A: Rol CLIENTE recibe HTTP 403 Forbidden real al intentar DELETE /api/products/1")
    @WithMockUser(username = "cliente.moar@tienda.com", roles = "CLIENTE")
    void testClientRole_DeniedOnProductDeletion_Returns403() throws Exception {
        mockMvc.perform(delete("/api/products/1"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("CP45-B: Rol ADMIN recibe HTTP 403 Forbidden real al consultar /api/admin/users (solo SUPER_ADMIN)")
    @WithMockUser(username = "admin@moar.cl", roles = "ADMIN")
    void testAdminRole_DeniedOnAdminUsers_Returns403() throws Exception {
        mockMvc.perform(get("/api/admin/users"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("CP45-C: Rol SUPER_ADMIN accede correctamente a /api/admin/users con HTTP 200")
    @WithMockUser(username = "superadmin@tienda.com", roles = "SUPER_ADMIN")
    void testSuperAdminRole_AllowedOnAdminUsers_Returns200() throws Exception {
        mockMvc.perform(get("/api/admin/users"))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("CP21 / DEF-002: GET /api/products público responde HTTP 200 con cabeceras CSP, DENY y nosniff")
    void testPublicProducts_HasSecurityHeaders_AndAnonymousPostBlocked() throws Exception {
        mockMvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(header().exists("Content-Security-Policy"))
                .andExpect(header().string("X-Frame-Options", "DENY"))
                .andExpect(header().string("X-Content-Type-Options", "nosniff"));

        mockMvc.perform(post("/api/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Intento\",\"precio\":1000,\"stock\":1}"))
                .andExpect(status().isForbidden());
    }
}
