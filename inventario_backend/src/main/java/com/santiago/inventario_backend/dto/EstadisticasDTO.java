package com.santiago.inventario_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EstadisticasDTO {

    private long totalEquipos;
    private long equiposConCable;
    private long equiposSinCable;
    private long totalCategorias;
    private Map<String, Long> equiposPorEstado;

}