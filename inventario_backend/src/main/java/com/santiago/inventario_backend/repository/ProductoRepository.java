package com.santiago.inventario_backend.repository;

import com.santiago.inventario_backend.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ProductoRepository extends JpaRepository<Producto, Long> {

    Optional<Producto> findByNumeroInventario(int numeroInventario);

    List<Producto> findBySerialContainingIgnoreCase(String serial);

    List<Producto> findByTipoContainingIgnoreCase(String tipo);

    List<Producto> findByMarcaContainingIgnoreCase(String marca);

    List<Producto> findByEstadoContainingIgnoreCase(String estado);

    List<Producto> findByCategoriaContainingIgnoreCase(String categoria);

    boolean existsByNumeroInventario(int numeroInventario);

    boolean existsBySerial(String serial);

    @Query("SELECT DISTINCT p.categoria FROM Producto p ORDER BY p.categoria")
    List<String> obtenerCategorias();

    @Query("SELECT COUNT(DISTINCT p.categoria) FROM Producto p")
    long contarCategorias();

    long countByCableIgnoreCase(String cable);

    long countByEstadoIgnoreCase(String estado);

}