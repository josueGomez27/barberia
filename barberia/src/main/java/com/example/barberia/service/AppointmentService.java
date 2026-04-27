package com.example.barberia.service;

import com.example.barberia.entity.*;
import com.example.barberia.repository.AppointmentRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AppointmentService {

    private final AppointmentRepository repository;

    public AppointmentService(AppointmentRepository repository) {
        this.repository = repository;
    }

    public List<Appointment> getAll() {
        return repository.findAll();
    }

    public Appointment create(Appointment appointment) {

        if (appointment.getFechaHora().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("La fecha debe ser futura");
        }

        if (appointment.getDuracionMin() == null) {
            appointment.setDuracionMin(30);
        }

        LocalDateTime inicio = appointment.getFechaHora();
        LocalDateTime fin = inicio.plusMinutes(appointment.getDuracionMin());

        for (Appointment a : repository.findAll()) {
            if (a.getEstado() == AppointmentStatus.RESERVADA) {
                LocalDateTime inicioB = a.getFechaHora();
                LocalDateTime finB = inicioB.plusMinutes(a.getDuracionMin());

                if (inicio.isBefore(finB) && inicioB.isBefore(fin)) {
                    throw new RuntimeException("Conflicto de horario");
                }
            }
        }

        appointment.setEstado(AppointmentStatus.RESERVADA);
        appointment.setCreadoEn(LocalDateTime.now());

        return repository.save(appointment);
    }

    public void cancel(Long id) {
        Appointment a = repository.findById(id).orElseThrow();
        a.setEstado(AppointmentStatus.CANCELADA);
        repository.save(a);
    }
}