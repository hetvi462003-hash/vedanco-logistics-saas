import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { supabase } from './supabase';

export interface InvoiceData {
    id?: string;
    trip_id: string;
    client_name: string;
    client_email: string;
    pickup_location: string;
    drop_location: string;
    truck_type: string;
    distance_km: number;
    freight_amount: number;
    gst_amount: number;
    platform_fee: number;
    total_amount: number;
    payment_status: string;
    delivery_date: string;
    transporter_id: string;
    client_id: string;
}

export const calculateInvoiceValues = (freight: number) => {
    const gst = freight * 0.05;
    const platform_fee = freight * 0.02; // Assuming 2% platform fee
    const total = freight + gst + platform_fee;
    return { gst, platform_fee, total };
};

export const createInvoiceRecord = async (booking: any) => {
    const freight = parseFloat(booking.amount?.toString().replace(/[^\d.]/g, '') || '0');
    const { gst, platform_fee, total } = calculateInvoiceValues(freight);

    const invoiceData = {
        trip_id: booking.id,
        client_id: booking.client_email || booking.client_name,
        transporter_id: booking.transporter_id,
        freight_amount: freight,
        gst_amount: gst,
        platform_fee: platform_fee,
        total_amount: total,
        status: booking.remaining_paid ? 'paid' : 'unpaid'
    };

    try {
        const { data, error } = await supabase
            .from('invoices')
            .insert([invoiceData])
            .select()
            .single();

        if (error) throw error;
        return data;
    } catch (err) {
        console.error('Error creating invoice:', err);
        return null;
    }
};

export const generateInvoicePDF = (data: InvoiceData) => {
    const doc = new jsPDF();

    // Logo & Header
    doc.setFillColor(30, 58, 138); // #1E3A8A
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('VEDANCO LOGISTICS', 15, 25);
    
    doc.setFontSize(10);
    doc.text('TAX INVOICE', 160, 25);

    // Company Info
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.text('Vedanco Logistics Pvt Ltd', 15, 55);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('123 Logistics Park, Sector 45', 15, 62);
    doc.text('Gurgaon, Haryana - 122001', 15, 67);
    doc.text('Contact: +91 98765 43210', 15, 72);
    doc.text('Email: billing@vedanco.com', 15, 77);

    // Client Info
    doc.setFont('helvetica', 'bold');
    doc.text('Bill To:', 120, 55);
    doc.setFont('helvetica', 'normal');
    doc.text(data.client_name, 120, 62);
    doc.text(data.client_email, 120, 67);

    // Invoice Meta
    doc.rect(15, 85, 180, 20);
    doc.setFont('helvetica', 'bold');
    doc.text('Invoice ID:', 20, 93);
    doc.text('Trip ID:', 80, 93);
    doc.text('Date:', 140, 93);
    doc.setFont('helvetica', 'normal');
    doc.text(data.id || 'TEMP', 45, 93);
    doc.text(data.trip_id, 100, 93);
    doc.text(data.delivery_date || new Date().toLocaleDateString(), 155, 93);

    // Trip Details Table
    autoTable(doc, {
        startY: 115,
        head: [['Description', 'Details']],
        body: [
            ['Pickup Location', data.pickup_location],
            ['Drop Location', data.drop_location],
            ['Truck Type', data.truck_type],
            ['Distance', `${data.distance_km} KM`],
            ['Delivery Date', data.delivery_date]
        ],
        theme: 'striped',
        headStyles: { fillColor: [30, 58, 138] }
    });

    // Price Breakdown Table
    autoTable(doc, {
        startY: (doc as any).lastAutoTable.finalY + 10,
        head: [['Item', 'Amount']],
        body: [
            ['Freight Amount', `INR ${data.freight_amount.toFixed(2)}`],
            ['GST (5%)', `INR ${data.gst_amount.toFixed(2)}`],
            ['Platform Fee', `INR ${data.platform_fee.toFixed(2)}`],
            ['Total Amount', `INR ${data.total_amount.toFixed(2)}`]
        ],
        theme: 'grid',
        headStyles: { fillColor: [30, 58, 138] },
        columnStyles: {
            1: { halign: 'right', fontStyle: 'bold' }
        }
    });

    // Footer
    const finalY = (doc as any).lastAutoTable.finalY + 20;
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(22, 163, 74); // Success green
    doc.text(`Payment Status: ${data.payment_status.toUpperCase()}`, 15, finalY);
    
    doc.setTextColor(100, 100, 100);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'italic');
    doc.text('Thank you for choosing Vedanco Logistics', 105, finalY + 20, { align: 'center' });

    // Download
    doc.save(`Invoice_${data.trip_id}.pdf`);
};
