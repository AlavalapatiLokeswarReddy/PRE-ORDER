package com.eatgo.controller;

import com.eatgo.dto.MenuItemDTO;
import com.eatgo.service.MenuItemService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/restaurants/{restaurantId}/categories/{categoryId}/items")
public class MenuItemController {

    @Autowired
    private MenuItemService menuItemService;

    @PostMapping
    @PreAuthorize("hasAnyRole('STAFF', 'RESTAURANT', 'ADMIN')")
    public ResponseEntity<MenuItemDTO> create(@PathVariable UUID restaurantId,
                                              @PathVariable UUID categoryId,
                                              @RequestBody MenuItemDTO dto) {
        // restaurantId is not used directly here but kept for URL consistency and future validation
        return ResponseEntity.ok(menuItemService.createItem(categoryId, dto));
    }

    @GetMapping
    public ResponseEntity<List<MenuItemDTO>> list(@PathVariable UUID restaurantId,
                                                   @PathVariable UUID categoryId) {
        return ResponseEntity.ok(menuItemService.getItemsByCategory(categoryId));
    }

    @GetMapping("/{itemId}")
    public ResponseEntity<MenuItemDTO> get(@PathVariable UUID restaurantId,
                                            @PathVariable UUID categoryId,
                                            @PathVariable UUID itemId) {
        return menuItemService.getItem(categoryId, itemId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{itemId}")
    @PreAuthorize("hasAnyRole('STAFF', 'RESTAURANT', 'ADMIN')")
    public ResponseEntity<MenuItemDTO> update(@PathVariable UUID restaurantId,
                                              @PathVariable UUID categoryId,
                                              @PathVariable UUID itemId,
                                              @RequestBody MenuItemDTO dto) {
        return ResponseEntity.ok(menuItemService.updateItem(categoryId, itemId, dto));
    }

    @DeleteMapping("/{itemId}")
    @PreAuthorize("hasAnyRole('STAFF', 'RESTAURANT', 'ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable UUID restaurantId,
                                       @PathVariable UUID categoryId,
                                       @PathVariable UUID itemId) {
        menuItemService.deleteItem(categoryId, itemId);
        return ResponseEntity.noContent().build();
    }
}
