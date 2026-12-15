package com.agritrack.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public class ScheduleTaskActionRequest {

    private LocalDate date;
    private String observation;
    private String reason;
    private Integer durationMinutes;
    private BigDecimal waterVolumeLitres;

    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }
    public String getObservation() { return observation; }
    public void setObservation(String observation) { this.observation = observation; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public Integer getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(Integer durationMinutes) { this.durationMinutes = durationMinutes; }
    public BigDecimal getWaterVolumeLitres() { return waterVolumeLitres; }
    public void setWaterVolumeLitres(BigDecimal waterVolumeLitres) { this.waterVolumeLitres = waterVolumeLitres; }
}
