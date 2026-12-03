package com.example.pweb_backend.controller;

import com.example.pweb_backend.model.Product;
import com.example.pweb_backend.repository.ProductRepository;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "*")
@Tag(name = "Products", description = "CRUD de productos")
public class ProductController {

    private final ProductRepository repo;

    public ProductController(ProductRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<Product> findAll() {
        return repo.findAll();
    }

    @GetMapping("/{id}")
    public Product findById(@PathVariable Long id) {
        return repo.findById(id).orElseThrow();
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Product p) {
        if (p.getPrecio() == null || p.getPrecio() <= 0) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "El precio del producto debe ser mayor a $0."));
        }
        if (p.getStock() != null && p.getStock() < 0) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "El stock del producto no puede ser negativo."));
        }
        p.setId(null);
        return ResponseEntity.ok(repo.save(p));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Product p) {
        if (p.getPrecio() == null || p.getPrecio() <= 0) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "El precio del producto debe ser mayor a $0."));
        }
        if (p.getStock() != null && p.getStock() < 0) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "El stock del producto no puede ser negativo."));
        }
        p.setId(id);
        return ResponseEntity.ok(repo.save(p));
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        repo.deleteById(id);
    }
}
