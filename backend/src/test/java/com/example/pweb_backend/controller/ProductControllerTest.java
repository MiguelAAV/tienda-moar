package com.example.pweb_backend.controller;

import com.example.pweb_backend.model.Product;
import com.example.pweb_backend.repository.ProductRepository;
import com.example.pweb_backend.repository.UserRepository;
import com.example.pweb_backend.security.JwtAuthenticationFilter;
import com.example.pweb_backend.security.SecurityConfig;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.autoconfigure.security.servlet.SecurityFilterAutoConfiguration;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Pruebas unitarias reales sobre ProductController con MockMvc y Mockito (@MockitoBean).
 * Cubre CP7, CP9 (DEF-001) y CP10 verificando invocaciones a ProductRepository.
 */
@WebMvcTest(
        controllers = ProductController.class,
        excludeFilters = @ComponentScan.Filter(
                type = FilterType.ASSIGNABLE_TYPE,
                classes = {JwtAuthenticationFilter.class, SecurityConfig.class}
        ),
        excludeAutoConfiguration = {
                SecurityAutoConfiguration.class,
                SecurityFilterAutoConfiguration.class,
                UserDetailsServiceAutoConfiguration.class
        }
)
@AutoConfigureMockMvc(addFilters = false)
class ProductControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private ProductRepository productRepository;

    @MockitoBean
    private UserRepository userRepository;

    @Test
    @DisplayName("CP7: POST /api/products válido persiste mediante ProductRepository y retorna HTTP 200")
    void testCreateProduct_Valid_ReturnsOkAndSaves() throws Exception {
        Product req = new Product();
        req.setNombre("Xiaomi Redmi Note 14");
        req.setBrand("Xiaomi");
        req.setPrecio(299990);
        req.setStock(20);
        req.setLiberado("LIBERADO");

        Product saved = new Product();
        saved.setId(10L);
        saved.setNombre("Xiaomi Redmi Note 14");
        saved.setBrand("Xiaomi");
        saved.setPrecio(299990);
        saved.setStock(20);
        saved.setLiberado("LIBERADO");

        when(productRepository.save(any(Product.class))).thenReturn(saved);

        mockMvc.perform(post("/api/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(10))
                .andExpect(jsonPath("$.precio").value(299990));

        verify(productRepository).save(any(Product.class));
    }

    @Test
    @DisplayName("CP9 / DEF-001: POST /api/products con precio negativo (-1000) retorna HTTP 400 y no persiste")
    void testCreateProduct_NegativePrice_ReturnsBadRequest() throws Exception {
        Product req = new Product();
        req.setNombre("Producto Precio Negativo");
        req.setBrand("Apple");
        req.setPrecio(-1000);
        req.setStock(5);

        mockMvc.perform(post("/api/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("El precio del producto debe ser mayor a $0."));

        verify(productRepository, never()).save(any(Product.class));
    }

    @Test
    @DisplayName("CP9 / DEF-001: PUT /api/products/{id} con precio 0 retorna HTTP 400 y no actualiza BD")
    void testUpdateProduct_ZeroPrice_ReturnsBadRequest() throws Exception {
        Product req = new Product();
        req.setNombre("iPhone 14");
        req.setBrand("Apple");
        req.setPrecio(0);
        req.setStock(4);

        mockMvc.perform(put("/api/products/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("El precio del producto debe ser mayor a $0."));

        verify(productRepository, never()).save(any(Product.class));
    }

    @Test
    @DisplayName("CP9-VAL: POST /api/products con stock negativo (-5) retorna HTTP 400")
    void testCreateProduct_NegativeStock_ReturnsBadRequest() throws Exception {
        Product req = new Product();
        req.setNombre("Galaxy A55");
        req.setBrand("Samsung");
        req.setPrecio(349990);
        req.setStock(-5);

        mockMvc.perform(post("/api/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("El stock del producto no puede ser negativo."));

        verify(productRepository, never()).save(any(Product.class));
    }

    @Test
    @DisplayName("CP10: DELETE /api/products/{id} invoca deleteById en repositorio y retorna HTTP 200")
    void testDeleteProduct_InvokesDeleteById() throws Exception {
        mockMvc.perform(delete("/api/products/1"))
                .andExpect(status().isOk());

        verify(productRepository).deleteById(1L);
    }
}
