package com.eatgo.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.util.Set;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "restaurants")
public class Restaurant {
    @Id
    @GeneratedValue
    private UUID id;

    @Column(nullable = false)
    private String name;

    private String description;

    private String address;

    private String contactPhone;

    // Preparation time estimate in minutes (default 30)
    private Integer defaultPreparationTimeMinutes = 30;

    // Grace period in minutes (default 15)
    private Integer gracePeriodMinutes = 15;

    @OneToMany(mappedBy = "restaurant", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Set<MenuCategory> categories;
}
