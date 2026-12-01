package com.eatgo.controller;

import com.eatgo.dto.MenuCategoryDTO;
import com.eatgo.service.MenuCategoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/restaurants/{restaurantId}/categories")
public class MenuCategoryController {

    @Autowired
    private MenuCategoryService menuCategoryService;

    @PostMapping
    @PreAuthorize("hasAnyRole('STAFF', 'RESTAURANT', 'ADMIN')")
    public ResponseEntity<MenuCategoryDTO> create(@PathVariable UUID restaurantId, @RequestBody MenuCategoryDTO dto) {
        return ResponseEntity.ok(menuCategoryService.createCategory(restaurantId, dto));
    }

    @GetMapping
    public ResponseEntity<List<MenuCategoryDTO>> list(@PathVariable UUID restaurantId) {
        return ResponseEntity.ok(menuCategoryService.getCategoriesByRestaurant(restaurantId));
    }

    @GetMapping("/{categoryId}")
    public ResponseEntity<MenuCategoryDTO> get(@PathVariable UUID restaurantId, @PathVariable UUID categoryId) {
        return menuCategoryService.getCategory(restaurantId, categoryId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{categoryId}")
    @PreAuthorize("hasAnyRole('STAFF', 'RESTAURANT', 'ADMIN')")
    public ResponseEntity<MenuCategoryDTO> update(@PathVariable UUID restaurantId, @PathVariable UUID categoryId, @RequestBody MenuCategoryDTO dto) {
        return ResponseEntity.ok(menuCategoryService.updateCategory(restaurantId, categoryId, dto));
    }

    @DeleteMapping("/{categoryId}")
    @PreAuthorize("hasAnyRole('STAFF', 'RESTAURANT', 'ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable UUID restaurantId, @PathVariable UUID categoryId) {
        menuCategoryService.deleteCategory(restaurantId, categoryId);
        return ResponseEntity.noContent().build();
    }
}
