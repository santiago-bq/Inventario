import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { utils, writeFileXLSX } from 'xlsx';

import { ProductoService } from '../../services/producto.service';
import { Producto, PageProducto } from '../../models/producto.model';
import { NotificacionService } from '../../services/notificacion.service';

@Component({
  selector: 'app-exportar',
  standalone: true,
  imports: [
    FormsModule
  ],
  templateUrl: './exportar.html',
  styleUrl: './exportar.css'
})
export class Exportar implements OnInit {

  categorias: string[] = [];

  categoriasSeleccionadas: string[] = [];

  nuevaCategoriaExportar = '';

  constructor(
    private productoService: ProductoService,
    private notificacion: NotificacionService,
    private cdRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    this.cargarCategorias();

  }

  cargarCategorias(): void {

    this.productoService
      .obtenerProductos(0, 1000)
      .subscribe({

        next: (data: PageProducto) => {

          const productos = data.content ?? [];

          const categorias = productos
            .map(p => p.categoria?.trim())
            .filter(
              (categoria): categoria is string =>
                !!categoria
            );

          this.categorias = [
            ...new Set(categorias)
          ];

          this.cdRef.detectChanges();

        },

        error: () => {

          this.notificacion.error(
            'Error de conexión',
            'No se pudieron cargar las categorías disponibles.'
          );

        }

      });

  }

  agregarCategoriaExportar(): void {

    const categoria =
      this.nuevaCategoriaExportar.trim();

    if (!categoria) {
      return;
    }

    const existe =
      this.categoriasSeleccionadas.some(
        c =>
          c.toLowerCase() ===
          categoria.toLowerCase()
      );

    if (!existe) {

      this.categoriasSeleccionadas.push(
        categoria
      );

    }

    this.nuevaCategoriaExportar = '';

  }

  quitarCategoriaExportar(
    categoria: string
  ): void {

    this.categoriasSeleccionadas =
      this.categoriasSeleccionadas.filter(
        c =>
          c.toLowerCase() !==
          categoria.toLowerCase()
      );

  }

  exportarExcel(): void {

    this.productoService
      .obtenerProductos(0, 1000)
      .subscribe({

        next: (data: PageProducto) => {

          let productosExportar =
            data.content ?? [];

          if (
            this.categoriasSeleccionadas.length > 0
          ) {

            productosExportar =
              productosExportar.filter(producto =>

                this.categoriasSeleccionadas.some(
                  categoria =>

                    categoria.toLowerCase() ===
                    producto.categoria?.toLowerCase()

                )

              );

          }

          if (
            productosExportar.length === 0
          ) {

            this.notificacion.advertencia(
              'Sin datos para exportar',
              'No hay productos que coincidan con las categorías seleccionadas.'
            );

            return;

          }

          const datosExcel =
            productosExportar.map(producto => ({

              'Número de inventario':
                producto.numeroInventario,

              'Serial':
                producto.serial,

              'Tipo':
                producto.tipo,

              'Marca':
                producto.marca,

              'Estado':
                producto.estado,

              'Cable':
                producto.cable,

              'Categoría':
                producto.categoria,

              'Observación':
                producto.observacion ?? ''

            }));

          const hoja =
            utils.json_to_sheet(
              datosExcel
            );

          const libro =
            utils.book_new();

          utils.book_append_sheet(
            libro,
            hoja,
            'Inventario'
          );

          writeFileXLSX(
            libro,
            'inventario.xlsx'
          );

          this.notificacion.exito(
            'Exportación completada',
            `Se exportaron ${productosExportar.length} productos correctamente.`
          );

        },

        error: () => {

          this.notificacion.error(
            'Error al exportar',
            'No se pudo conectar con el servidor para obtener los datos.'
          );

        }

      });

  }

}