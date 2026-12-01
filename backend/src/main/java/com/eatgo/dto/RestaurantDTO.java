package com.eatgo.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class RestaurantDTO {
    private String id;
    @NotBlank
    private String name;
    private String description;
    private String address;
    private String contactPhone;
    private Integer defaultPreparationTimeMinutes;
    private Integer gracePeriodMinutes;
    // getters & setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getContactPhone() { return contactPhone; }
    public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }
    public Integer getDefaultPreparationTimeMinutes() { return defaultPreparationTimeMinutes; }
    public void setDefaultPreparationTimeMinutes(Integer minutes) { this.defaultPreparationTimeMinutes = minutes; }
    public Integer getGracePeriodMinutes() { return gracePeriodMinutes; }
    public void setGracePeriodMinutes(Integer minutes) { this.gracePeriodMinutes = minutes; }
}
