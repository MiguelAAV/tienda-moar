package com.example.pweb_backend.integration;

import com.example.pweb_backend.model.Order;
import com.example.pweb_backend.model.Product;
import com.example.pweb_backend.repository.OrderRepository;
import com.example.pweb_backend.repository.ProductRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Prueba de Integración Flujo Producto -> Compra (Pauta ET 361406624.pdf pág. 4).
 * Verifica la integración real entre ProductController, OrderController, JPA/Hibernate y MySQL
 * con rollback transaccional automático al finalizar.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class ProductOrderIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Test
    @DisplayName("INT-01: Administrador crea producto válido y Cliente genera compra verificada en OrderController + MySQL")
    @WithMockUser(username = "admin@moar.cl", roles = "ADMIN")
    void testCreateProductThenOrder_EndToEndIntegration() throws Exception {
        // 1. Paso ADMIN: Ingreso de producto por ProductController -> MySQL
        Product nuevo = new Product();
        nuevo.setNombre("Equipo Integracion ET 256GB");
        nuevo.setBrand("Samsung");
        nuevo.setDescripcion("Prueba de integracion Producto -> Compra");
        nuevo.setPrecio(250000);
        nuevo.setStock(10);
        nuevo.setLiberado("LIBERADO");

        MvcResult createRes = mockMvc.perform(post("/api/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(nuevo)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nombre").value("Equipo Integracion ET 256GB"))
                .andReturn();

        JsonNode createdJson = objectMapper.readTree(createRes.getResponse().getContentAsString());
        long productId = createdJson.get("id").asLong();
        assertTrue(productRepository.findById(productId).isPresent());

        // 2. Paso CLIENTE: Consulta catálogo y genera boleta/orden sobre el producto creado
        mockMvc.perform(get("/api/products/" + productId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.precio").value(250000));

        Map<String, Object> orderPayload = Map.of(
                "clienteNombre", "Cliente Integracion",
                "clienteEmail", "cliente.integracion@tienda.com",
                "items", List.of(Map.of(
                        "productId", productId,
                        "nombre", "Equipo Integracion ET 256GB",
                        "cantidad", 2,
                        "precioUnitario", 250000
                ))
        );

        MvcResult orderRes = mockMvc.perform(post("/api/orders")
                        .with(user("cliente.moar@tienda.com").roles("CLIENTE"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(orderPayload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(500000))
                .andExpect(jsonPath("$.items[0].subtotal").value(500000))
                .andReturn();

        long orderId = objectMapper.readTree(orderRes.getResponse().getContentAsString()).get("id").asLong();
        Order persisted = orderRepository.findById(orderId).orElseThrow();
        assertEquals(500000, persisted.getTotal());
        assertEquals(1, persisted.getItems().size());
        assertEquals("Equipo Integracion ET 256GB", persisted.getItems().get(0).getProductoNombre());
    }
}
