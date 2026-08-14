import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { utils, writeFileXLSX } from 'xlsx';

import { ProductoService } from '../../services/producto.service';
import { Producto, PageProducto } from '../../models/producto.model';
import { NotificacionService } from '../../services/notificacion.service';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink
  ],
  templateUrl: './productos.html',
  styleUrl: './productos.css'
})
export class Productos implements OnInit {

  productos: Producto[] = [];

  page = 0;
  size = 10;

  totalPages = 0;
  totalElements = 0;

  productoSeleccionado: Producto | null = null;

  mostrarModal = false;
  modoEdicion = false;

  mostrarConfirmacion = false;

  guardando = false;
  eliminando = false;

  // CONSULTAS
  terminoBusqueda = '';
  campoBusqueda = 'serial';

  // EXPORTAR
  categorias: string[] = [];
  categoriasSeleccionadas: string[] = [];
  nuevaCategoriaExportar = '';


  constructor(
    private productoService: ProductoService,
    private notificacion: NotificacionService,
    private cdRef: ChangeDetectorRef
  ) {}


  ngOnInit(): void {

    this.cargarProductos();
    this.cargarCategorias();

  }


  // =========================
  // PRODUCTOS
  // =========================

  cargarProductos(): void {

    this.productoService
      .obtenerProductos(this.page, this.size)
      .subscribe({

        next: (data: PageProducto) => {

          this.productos = data.content ?? [];

          this.totalElements =
            data.totalElements ?? 0;

          this.totalPages =
            data.totalPages ?? 0;

          this.cdRef.detectChanges();

        },

        error: () => {

          this.productos = [];

          this.totalElements = 0;

          this.totalPages = 0;

          this.notificacion.error(
            'Error de conexión',
            'No se pudo conectar con el servidor. Verifica que el backend esté en ejecución.'
          );

          this.cdRef.detectChanges();

        }

      });

  }


  // =========================
  // CONSULTAS
  // =========================

  buscarProductos(): void {

    const termino = this.terminoBusqueda.trim();

    if (!termino) {
      this.cargarProductos();
      return;
    }

    const manejarError = () => {

      this.productos = [];
      this.totalElements = 0;
      this.totalPages = 0;

      this.notificacion.error(
        'Error de búsqueda',
        'No se pudo completar la búsqueda. Verifica la conexión con el servidor.'
      );

      this.cdRef.detectChanges();

    };

    switch (this.campoBusqueda) {

      case 'numeroInventario': {

        const numero = Number(termino);

        if (isNaN(numero)) {

          this.notificacion.advertencia(
            'Valor inválido',
            'El número de inventario debe ser numérico.'
          );

          return;
        }

        this.productoService
          .buscarPorNumeroInventario(numero)
          .subscribe({

            next: (producto) => {

              this.productos = [producto];

              this.totalElements = 1;
              this.totalPages = 1;
              this.page = 0;

              this.cdRef.detectChanges();

            },

            error: (error) => {

              if (error.status === 404) {

                this.productos = [];
                this.totalElements = 0;
                this.totalPages = 0;

                this.notificacion.advertencia(
                  'Sin resultados',
                  `No se encontró ningún producto con el número de inventario "${termino}".`
                );

                this.cdRef.detectChanges();

              } else {
                manejarError();
              }

            }

          });

        break;
      }


      case 'serial':

        this.productoService
          .buscarPorSerial(termino)
          .subscribe({

            next: (productos) => {

              this.mostrarResultadosBusqueda(productos, termino);

            },

            error: manejarError

          });

        break;


      case 'tipo':

        this.productoService
          .buscarPorTipo(termino)
          .subscribe({

            next: (productos) => {

              this.mostrarResultadosBusqueda(productos, termino);

            },

            error: manejarError

          });

        break;


      case 'marca':

        this.productoService
          .buscarPorMarca(termino)
          .subscribe({

            next: (productos) => {

              this.mostrarResultadosBusqueda(productos, termino);

            },

            error: manejarError

          });

        break;


      case 'estado':

        this.productoService
          .buscarPorEstado(termino)
          .subscribe({

            next: (productos) => {

              this.mostrarResultadosBusqueda(productos, termino);

            },

            error: manejarError

          });

        break;


      case 'categoria':

        this.productoService
          .buscarPorCategoria(termino)
          .subscribe({

            next: (productos) => {

              this.mostrarResultadosBusqueda(productos, termino);

            },

            error: manejarError

          });

        break;

    }

  }

  mostrarResultadosBusqueda(productos: Producto[], termino: string): void {

    this.productos = productos;

    this.totalElements = productos.length;
    this.totalPages = 1;
    this.page = 0;

    if (productos.length === 0) {

      this.notificacion.advertencia(
        'Sin resultados',
        `No se encontraron productos para "${termino}".`
      );

    }

    this.cdRef.detectChanges();

  }


  limpiarBusqueda(): void {

    this.terminoBusqueda = '';

    this.page = 0;

    this.cargarProductos();

  }


  // =========================
  // CATEGORÍAS
  // =========================

  cargarCategorias(): void {

    this.productoService
      .obtenerProductos(0, 1000)
      .subscribe({

        next: (data: PageProducto) => {

          const productos =
            data.content ?? [];

          const categorias =
            productos

              .map(p =>
                p.categoria?.trim()
              )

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
            'Error',
            'No se pudieron cargar las categorías.'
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


  // =========================
  // EXPORTAR EXCEL
  // =========================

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


  // =========================
  // MODAL
  // =========================

  abrirDetalle(
    producto: Producto
  ): void {

    this.productoSeleccionado = {
      ...producto
    };

    this.mostrarModal = true;

    this.modoEdicion = false;

    this.cdRef.detectChanges();

  }


  cerrarModal(): void {

    this.mostrarModal = false;

    this.modoEdicion = false;

    this.productoSeleccionado = null;

    this.cdRef.detectChanges();

  }


  activarEdicion(): void {

    this.modoEdicion = true;

    this.cdRef.detectChanges();

  }


  cancelarEdicion(): void {

    if (!this.productoSeleccionado) {
      return;
    }


    const productoOriginal =
      this.productos.find(
        p =>
          p.id ===
          this.productoSeleccionado?.id
      );


    if (productoOriginal) {

      this.productoSeleccionado = {
        ...productoOriginal
      };

    }


    this.modoEdicion = false;

    this.cdRef.detectChanges();

  }


  // =========================
  // ACTUALIZAR
  // =========================

  guardarCambios(): void {

    if (!this.productoSeleccionado?.id) {

      this.notificacion.error(
        'Error',
        'No se pudo identificar el producto a actualizar.'
      );

      return;

    }


    const id =
      this.productoSeleccionado.id;


    this.guardando = true;

    this.cdRef.detectChanges();


    this.productoService
      .actualizarProducto(
        id,
        this.productoSeleccionado
      )
      .subscribe({

        next: (productoActualizado) => {

          const indice =
            this.productos.findIndex(
              p =>
                p.id === id
            );


          if (indice !== -1) {

            this.productos[indice] =
              productoActualizado;

          }


          this.productoSeleccionado =
            {
              ...productoActualizado
            };


          this.modoEdicion = false;

          this.guardando = false;

          this.notificacion.exito(
            'Producto actualizado',
            'Los cambios se guardaron correctamente.'
          );

          this.cdRef.detectChanges();

        },

        error: (error) => {

          this.guardando = false;

          if (error.status === 409) {

            this.notificacion.error(
              'Número de inventario duplicado',
              'Ya existe un producto con ese número de inventario.'
            );

          } else if (error.status === 404) {

            this.notificacion.error(
              'Producto no encontrado',
              'El producto que intentas actualizar ya no existe en el sistema.'
            );

          } else if (error.status === 0) {

            this.notificacion.error(
              'Sin conexión',
              'No se pudo conectar con el servidor. Verifica que el backend esté activo.'
            );

          } else {

            this.notificacion.error(
              'Error al actualizar',
              'No se pudieron guardar los cambios. Inténtalo nuevamente.'
            );

          }

          this.cdRef.detectChanges();

        }

      });

  }


  // =========================
  // ELIMINAR
  // =========================

  pedirConfirmacionEliminar(
    producto: Producto
  ): void {

    this.productoSeleccionado =
      {
        ...producto
      };

    this.mostrarConfirmacion = true;

    this.cdRef.detectChanges();

  }


  cancelarEliminar(): void {

    this.mostrarConfirmacion = false;

    this.productoSeleccionado = null;

    this.cdRef.detectChanges();

  }


  confirmarEliminar(): void {

    if (!this.productoSeleccionado?.id) {

      return;

    }


    const id =
      this.productoSeleccionado.id;


    this.eliminando = true;

    this.cdRef.detectChanges();


    this.productoService
      .eliminarProducto(id)
      .subscribe({

        next: () => {

          this.productos =
            this.productos.filter(
              p =>
                p.id !== id
            );


          this.totalElements--;

          this.mostrarConfirmacion = false;

          this.productoSeleccionado = null;

          this.eliminando = false;

          this.notificacion.exito(
            'Producto eliminado',
            'El producto fue eliminado correctamente del inventario.'
          );

          this.cdRef.detectChanges();

        },

        error: (error) => {

          this.eliminando = false;

          if (error.status === 404) {

            this.notificacion.error(
              'Producto no encontrado',
              'El producto que intentas eliminar ya no existe.'
            );

          } else if (error.status === 0) {

            this.notificacion.error(
              'Sin conexión',
              'No se pudo conectar con el servidor.'
            );

          } else {

            this.notificacion.error(
              'Error al eliminar',
              'No se pudo eliminar el producto. Inténtalo de nuevo.'
            );

          }

          this.cdRef.detectChanges();

        }

      });

  }


  // =========================
  // PAGINACIÓN
  // =========================

  paginaAnterior(): void {

    if (this.page > 0) {

      this.page--;

      this.cargarProductos();

    }

  }


  paginaSiguiente(): void {

    if (
      this.page <
      this.totalPages - 1
    ) {

      this.page++;

      this.cargarProductos();

    }

  }

}