package com.santiago.inventario_backend.service;

import com.santiago.inventario_backend.model.Producto;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;

@Service
public class ExportacionService {

    public byte[] exportarExcel(List<Producto> productos) throws IOException {

        Workbook workbook = new XSSFWorkbook();

        Sheet sheet = workbook.createSheet("Productos");

        Row titulo = sheet.createRow(0);
        titulo.createCell(0).setCellValue("Sistema de Inventario");

        Row fecha = sheet.createRow(1);
        fecha.createCell(0).setCellValue("Fecha de exportación: " + java.time.LocalDate.now());

        Row encabezado = sheet.createRow(3);

        encabezado.createCell(0).setCellValue("N");
        encabezado.createCell(1).setCellValue("Serial");
        encabezado.createCell(2).setCellValue("Tipo");
        encabezado.createCell(3).setCellValue("Marca");
        encabezado.createCell(4).setCellValue("Estado");
        encabezado.createCell(5).setCellValue("Cable");
        encabezado.createCell(6).setCellValue("Categoria");
        encabezado.createCell(7).setCellValue("Observacion");
        int fila = 4;

        for (Producto producto : productos) {

            Row row = sheet.createRow(fila++);

            row.createCell(0).setCellValue(producto.getNumeroInventario());
            row.createCell(1).setCellValue(producto.getSerial());
            row.createCell(2).setCellValue(producto.getTipo());
            row.createCell(3).setCellValue(producto.getMarca());
            row.createCell(4).setCellValue(producto.getEstado());
            row.createCell(5).setCellValue(producto.getCable());
            row.createCell(6).setCellValue(producto.getCategoria());
            row.createCell(7).setCellValue(
                    producto.getObservacion() == null
                            ? ""
                            : producto.getObservacion()
            );

        }

        for (int i = 0; i < 8; i++) {
            sheet.autoSizeColumn(i);
        }

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();

        workbook.write(outputStream);

        workbook.close();

        return outputStream.toByteArray();

    }

    public byte[] exportarPDF(List<Producto> productos)
            throws IOException, DocumentException {

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();

        Document document = new Document();

        PdfWriter.getInstance(document, outputStream);

        document.open();

        document.add(new Paragraph("Sistema de Inventario"));
        document.add(new Paragraph("Fecha de exportación: " + java.time.LocalDate.now()));
        document.add(new Paragraph(" "));

        PdfPTable tabla = new PdfPTable(8);

        tabla.addCell("N");
        tabla.addCell("Serial");
        tabla.addCell("Tipo");
        tabla.addCell("Marca");
        tabla.addCell("Estado");
        tabla.addCell("Cable");
        tabla.addCell("Categoría");
        tabla.addCell("Observación");

        for (Producto producto : productos) {

            tabla.addCell(String.valueOf(producto.getNumeroInventario()));
            tabla.addCell(producto.getSerial());
            tabla.addCell(producto.getTipo());
            tabla.addCell(producto.getMarca());
            tabla.addCell(producto.getEstado());
            tabla.addCell(producto.getCable());
            tabla.addCell(producto.getCategoria());
            tabla.addCell(
                    producto.getObservacion() == null
                            ? ""
                            : producto.getObservacion()
            );

        }

        document.add(tabla);

        document.close();

        return outputStream.toByteArray();

    }

    public byte[] exportarCSV(List<Producto> productos) {

        StringBuilder csv = new StringBuilder();

        csv.append("N,Serial,Tipo,Marca,Estado,Cable,Categoria,Observacion\n");

        for (Producto producto : productos) {

            csv.append(String.valueOf(producto.getNumeroInventario())).append(",");
            csv.append(producto.getSerial()).append(",");
            csv.append(producto.getTipo()).append(",");
            csv.append(producto.getMarca()).append(",");
            csv.append(producto.getEstado()).append(",");
            csv.append(producto.getCable()).append(",");
            csv.append(producto.getCategoria()).append(",");
            csv.append(producto.getObservacion() == null ? "" : producto.getObservacion());
            csv.append("\n");
        }

        return csv.toString().getBytes();

    }

}