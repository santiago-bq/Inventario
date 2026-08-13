package com.santiago.inventario_backend.service;

import com.santiago.inventario_backend.model.Producto;
import com.santiago.inventario_backend.repository.ProductoRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import com.santiago.inventario_backend.dto.EstadisticasDTO;
import java.util.HashMap;
import java.util.Map;

import java.util.List;

@Service
public class ProductoService {

    private final ProductoRepository productoRepository;

    public ProductoService(ProductoRepository productoRepository) {
        this.productoRepository = productoRepository;
    }

    // Listar con paginación y ordenamiento
    public Page<Producto> getListaProductos(int page,
                                            int size,
                                            String ordenarPor,
                                            String direccion) {

        Sort sort = direccion.equalsIgnoreCase("desc")
                ? Sort.by(ordenarPor).descending()
                : Sort.by(ordenarPor).ascending();

        return productoRepository.findAll(
                PageRequest.of(page, size, sort)
        );
    }

    // Obtener por id
    public Producto obtenerProducto(Long id) {

        return productoRepository.findById(id)
                .orElse(null);

    }

    // Agregar
    public Producto agregarProducto(Producto producto) {

        if (productoRepository.existsByNumeroInventario(producto.getNumeroInventario())) {
            throw new IllegalArgumentException(
                    "Ya existe un equipo con ese número de inventario."
            );
        }

        if (productoRepository.existsBySerial(producto.getSerial())) {
            throw new IllegalArgumentException(
                    "Ya existe un equipo con ese serial."
            );
        }

        return productoRepository.save(producto);

    }
    // Actualizar
    public Producto actualizarProducto(Long id, Producto datos) {

        Producto producto = productoRepository.findById(id)
                .orElse(null);

        if (producto == null) {
            return null;
        }

        // Validar número de inventario
        if (producto.getNumeroInventario() != datos.getNumeroInventario()) {

            if (productoRepository.existsByNumeroInventario(datos.getNumeroInventario())) {
                throw new IllegalArgumentException(
                        "Ya existe un equipo con ese número de inventario."
                );
            }
        }

        // Validar serial
        if (!producto.getSerial().equalsIgnoreCase(datos.getSerial())) {

            if (productoRepository.existsBySerial(datos.getSerial())) {
                throw new IllegalArgumentException(
                        "Ya existe un equipo con ese serial."
                );
            }
        }

        producto.setNumeroInventario(datos.getNumeroInventario());
        producto.setSerial(datos.getSerial());
        producto.setTipo(datos.getTipo());
        producto.setMarca(datos.getMarca());
        producto.setEstado(datos.getEstado());
        producto.setCable(datos.getCable());
        producto.setCategoria(datos.getCategoria());
        producto.setObservacion(datos.getObservacion());

        return productoRepository.save(producto);
    }

    // Eliminar
    public boolean eliminarProducto(Long id) {

        if (!productoRepository.existsById(id)) {
            return false;
        }

        productoRepository.deleteById(id);

        return true;

    }

    // Buscar por número de inventario
    public Producto buscarPorNumeroInventario(int numeroInventario) {
        return productoRepository.findByNumeroInventario(numeroInventario)
                .orElse(null);
    }

    // Buscar por serial
    public List<Producto> buscarPorSerial(String serial) {
        return productoRepository.findBySerialContainingIgnoreCase(serial);
    }

    // Buscar por tipo
    public List<Producto> buscarPorTipo(String tipo) {
        return productoRepository.findByTipoContainingIgnoreCase(tipo);
    }

    // Buscar por marca
    public List<Producto> buscarPorMarca(String marca) {
        return productoRepository.findByMarcaContainingIgnoreCase(marca);
    }

    // Buscar por estado
    public List<Producto> buscarPorEstado(String estado) {
        return productoRepository.findByEstadoContainingIgnoreCase(estado);
    }

    // Buscar por categoría
    public List<Producto> buscarPorCategoria(String categoria) {
        return productoRepository.findByCategoriaContainingIgnoreCase(categoria);
    }

    public List<Producto> obtenerTodos() {
        return productoRepository.findAll();
    }

    public List<String> obtenerCategorias() {
        return productoRepository.obtenerCategorias();
    }

    public EstadisticasDTO obtenerEstadisticas() {

        Map<String, Long> estados = new HashMap<>();

        estados.put("Bueno",
                productoRepository.countByEstadoIgnoreCase("Bueno"));

        estados.put("Regular",
                productoRepository.countByEstadoIgnoreCase("Regular"));

        estados.put("Malo",
                productoRepository.countByEstadoIgnoreCase("Malo"));

        return new EstadisticasDTO(

                productoRepository.count(),

                productoRepository.countByCableIgnoreCase("Si"),

                productoRepository.countByCableIgnoreCase("No"),

                productoRepository.contarCategorias(),

                estados

        );

    }
    public List<Producto> guardarTodos(List<Producto> productos) {

        for (Producto producto : productos) {

            if (productoRepository.existsByNumeroInventario(producto.getNumeroInventario())) {
                throw new IllegalArgumentException(
                        "Ya existe el número de inventario: " + producto.getNumeroInventario()
                );
            }

            if (productoRepository.existsBySerial(producto.getSerial())) {
                throw new IllegalArgumentException(
                        "Ya existe el serial: " + producto.getSerial()
                );
            }
        }

        return productoRepository.saveAll(productos);
    }

}