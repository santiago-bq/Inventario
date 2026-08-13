package com.santiago.inventario_backend.controller;

import com.santiago.inventario_backend.model.Producto;
import com.santiago.inventario_backend.service.ProductoService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpHeaders;
import java.io.IOException;
import com.santiago.inventario_backend.service.ExportacionService;
import com.santiago.inventario_backend.dto.EstadisticasDTO;

import java.util.List;

@RestController
@RequestMapping("/productos")
public class ProductoController {

    private final ProductoService productoService;
    private final ExportacionService exportacionService;

    public ProductoController(ProductoService productoService,
                              ExportacionService exportacionService) {
        this.productoService = productoService;
        this.exportacionService = exportacionService;
    }

    @GetMapping("/exportar/excel")
    public ResponseEntity<byte[]> exportarExcel() throws IOException {

        byte[] archivo = exportacionService.exportarExcel(
                productoService.obtenerTodos()
        );

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=productos.xlsx")
                .header(HttpHeaders.CONTENT_TYPE,
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
                .body(archivo);
    }

    @GetMapping("/exportar/excel/{categoria}")
    public ResponseEntity<byte[]> exportarExcelCategoria(
            @PathVariable String categoria) throws IOException {

        byte[] archivo = exportacionService.exportarExcel(
                productoService.buscarPorCategoria(categoria)
        );

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=" + categoria + ".xlsx")
                .header(HttpHeaders.CONTENT_TYPE,
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
                .body(archivo);
    }

    @GetMapping("/exportar/pdf")
    public ResponseEntity<byte[]> exportarPDF()
            throws IOException, com.lowagie.text.DocumentException {

        byte[] archivo = exportacionService.exportarPDF(
                productoService.obtenerTodos()
        );

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=productos.pdf")
                .header(HttpHeaders.CONTENT_TYPE,
                        "application/pdf")
                .body(archivo);

    }

    @GetMapping("/exportar/pdf/{categoria}")
    public ResponseEntity<byte[]> exportarPDFCategoria(
            @PathVariable String categoria)
            throws IOException, com.lowagie.text.DocumentException {

        byte[] archivo = exportacionService.exportarPDF(
                productoService.buscarPorCategoria(categoria)
        );

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=" + categoria + ".pdf")
                .header(HttpHeaders.CONTENT_TYPE,
                        "application/pdf")
                .body(archivo);
    }

    @GetMapping("/exportar/csv/{categoria}")
    public ResponseEntity<byte[]> exportarCSVCategoria(
            @PathVariable String categoria) {

        byte[] archivo = exportacionService.exportarCSV(
                productoService.buscarPorCategoria(categoria)
        );

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=" + categoria + ".csv")
                .header(HttpHeaders.CONTENT_TYPE,
                        "text/csv")
                .body(archivo);
    }

    // Listar productos con paginación y ordenamiento
    @GetMapping
    public ResponseEntity<Page<Producto>> getListaProductos(

            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String ordenarPor,
            @RequestParam(defaultValue = "asc") String direccion
    ) {

        return ResponseEntity.ok(
                productoService.getListaProductos(
                        page,
                        size,
                        ordenarPor,
                        direccion
                )
        );

    }

    // Buscar por ID
    @GetMapping("/{id}")
    public ResponseEntity<Producto> obtenerProducto(@PathVariable Long id) {

        Producto producto = productoService.obtenerProducto(id);

        if (producto != null) {
            return ResponseEntity.ok(producto);
        }

        return ResponseEntity.notFound().build();
    }

    @GetMapping("/numero/{numeroInventario}")
    public ResponseEntity<Producto> buscarPorNumeroInventario(
            @PathVariable int numeroInventario) {

        Producto producto = productoService.buscarPorNumeroInventario(numeroInventario);

        if (producto != null) {
            return ResponseEntity.ok(producto);
        }

        return ResponseEntity.notFound().build();
    }

    @GetMapping("/serial/{serial}")
    public ResponseEntity<List<Producto>> buscarPorSerial(
            @PathVariable String serial) {

        return ResponseEntity.ok(
                productoService.buscarPorSerial(serial)
        );

    }

    @GetMapping("/tipo/{tipo}")
    public ResponseEntity<List<Producto>> buscarPorTipo(
            @PathVariable String tipo) {

        return ResponseEntity.ok(
                productoService.buscarPorTipo(tipo)
        );

    }

    @GetMapping("/marca/{marca}")
    public ResponseEntity<List<Producto>> buscarPorMarca(
            @PathVariable String marca) {

        return ResponseEntity.ok(
                productoService.buscarPorMarca(marca)
        );

    }

    @GetMapping("/estado/{estado}")
    public ResponseEntity<List<Producto>> buscarPorEstado(
            @PathVariable String estado) {

        return ResponseEntity.ok(
                productoService.buscarPorEstado(estado)
        );

    }

    @GetMapping("/categoria/{categoria}")
    public ResponseEntity<List<Producto>> buscarPorCategoria(
            @PathVariable String categoria) {

        return ResponseEntity.ok(
                productoService.buscarPorCategoria(categoria)
        );

    }

    @GetMapping("/estadisticas")
    public ResponseEntity<EstadisticasDTO> obtenerEstadisticas() {

        return ResponseEntity.ok(
                productoService.obtenerEstadisticas()
        );

    }

    // Agregar
    @PostMapping
    public ResponseEntity<Producto> agregarProducto(
            @Valid @RequestBody Producto producto) {

        Producto nuevoProducto = productoService.agregarProducto(producto);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(nuevoProducto);
    }

    @PostMapping("/lote")
    public ResponseEntity<List<Producto>> agregarProductos(
            @RequestBody List<Producto> productos) {

        return ResponseEntity.ok(productoService.guardarTodos(productos));
    }

    // Actualizar
    @PutMapping("/{id}")
    public ResponseEntity<Producto> editarProducto(
            @PathVariable Long id,
            @Valid @RequestBody Producto producto) {

        Producto actualizado = productoService.actualizarProducto(id, producto);

        if (actualizado != null) {
            return ResponseEntity.ok(actualizado);
        }

        return ResponseEntity.notFound().build();
    }

    // Eliminar
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarProducto(@PathVariable Long id) {

        if (productoService.eliminarProducto(id)) {
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.notFound().build();
    }

}