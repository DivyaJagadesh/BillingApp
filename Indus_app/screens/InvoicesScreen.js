// screens/InvoiceScreen.js
import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, ScrollView, Alert } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { ToWords } from 'to-words';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function InvoiceScreen() {
  const [billNo, setBillNo] = useState('');
  const [billDate, setBillDate] = useState(new Date());
  const [showBillDate, setShowBillDate] = useState(false);

  const [clientName, setClientName] = useState('');
  const [gstin, setGstin] = useState('');
  const [vehicleNo, setVehicleNo] = useState('');

  // Order/dispatch/etc (optional fields)
  const [orderNo, setOrderNo] = useState('');
  const [orderDate, setOrderDate] = useState('');
  const [dispatchNo, setDispatchNo] = useState('');
  const [dispatchDate, setDispatchDate] = useState('');
  const [lrNo, setLrNo] = useState('');
  const [lrDate, setLrDate] = useState('');
  const [freight, setFreight] = useState('');
  const [documentsThrough, setDocumentsThrough] = useState('');

  // Multiple items state (start with one row)
  const [items, setItems] = useState([
    { item: '2lt Tilting Grinder Stone Set (Bottom and Roller)', quantity: '', price: '', amount: 0 },
  ]);

  // Add new item row
  const addItem = () => {
    setItems([
      ...items,
      { item: '2lt Tilting Grinder Stone Set (Bottom and Roller)', quantity: '', price: '', amount: 0 },
    ]);
  };

  // Delete item row (prevent deleting last row)
  const deleteItem = (index) => {
    if (items.length === 1) {
      Alert.alert('Action not allowed', 'Invoice must contain at least one item.');
      return;
    }
    const updated = items.filter((_, i) => i !== index);
    setItems(updated);
  };

  // Update item fields; recalc amount for that row
  const updateItem = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;

    if (field === 'quantity' || field === 'price') {
      const qty = parseFloat(newItems[index].quantity) || 0;
      const pr = parseFloat(newItems[index].price) || 0;
      newItems[index].amount = qty * pr;
    }
    setItems(newItems);
  };

  // Calculate totals across all items (used for live preview & PDF)
  const calculateTotals = () => {
    let subTotal = 0;
    items.forEach((it) => {
      // ensure amount up-to-date even if user didn't trigger updateItem for both fields
      const qty = parseFloat(it.quantity) || 0;
      const pr = parseFloat(it.price) || 0;
      const amt = qty * pr;
      subTotal += amt;
    });
    const gst = subTotal * 0.18;
    const grandTotal = subTotal + gst;
    return { subTotal, gst, grandTotal };
  };
  const toWords = new ToWords({
  localeCode: 'en-IN',
  converterOptions: {
    currency: true,
    ignoreDecimal: true,
    doNotAddOnly: false,
  },
});


  // Generate PDF (validates compulsory fields)
  const generatePDF = async () => {
    // validations
    if (!billNo.trim() || !clientName.trim() || !gstin.trim() || !vehicleNo.trim()) {
      Alert.alert('Missing Info', 'Please fill Bill No, Client Name, GSTIN, and Vehicle No.');
      return;
    }
    if (!billDate) {
      Alert.alert('Missing Info', 'Please select Bill Date.');
      return;
    }
    if (items.length === 0) {
      Alert.alert('No Items', 'Please add at least one item.');
      return;
    }
    if (items.some((i) => !i.item || !i.quantity || !i.price)) {
      Alert.alert('Missing Item Info', 'Please fill Item, Qty and Price for all rows.');
      return;
    }

    const { subTotal, gst, grandTotal } = calculateTotals();

    // Build table rows for PDF
    const itemRows = items
      .map((i, idx) => {
        const qty = parseFloat(i.quantity) || 0;
        const pr = parseFloat(i.price) || 0;
        const amt = (qty * pr).toFixed(2);
        return `
          <tr>
            <td style="padding:6px; border:1px solid #000; text-align:center;">${idx + 1}</td>
            <td style="padding:6px; border:1px solid #000; text-align:left;">${i.item}</td>
            <td style="padding:6px; border:1px solid #000; text-align:center;">${i.quantity}</td>
            <td style="padding:6px; border:1px solid #000; text-align:right;">${parseFloat(pr).toFixed(2)}</td>
            <td style="padding:6px; border:1px solid #000; text-align:right;">${amt}</td>
          </tr>
        `;
      })
      .join('');

    const html = `
      <html>
        <head>
          <meta charset="utf-8"/>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; color: #222; }
            h1 { text-align:center; color:#1a237e; margin:0 0 8px 0; }
            .company-box { border:2px solid #1a237e; padding:10px; text-align:center; background:#f3f4f6; margin-bottom:10px; }
            .company-box h2 { margin:0; color:#0d47a1; text-decoration:underline; }
            .details-box { border:1px solid #000; padding:8px; margin-bottom:10px; background:#fff; }
            table { width:100%; border-collapse: collapse; margin-top:10px; font-size:12px; }
            th { background:#e8eaf6; color:#1a237e; padding:8px; border:1px solid #000; }
            td { padding:6px; border:1px solid #000; }
            .totals { width: 100%; margin-top:12px; font-size:12px; }
            .totals td { padding:6px; border:1px solid #000; }
            .right { text-align:right; }
            .amount-words { margin-top:18px; font-weight:600; }
            .footer { margin-top:20px; font-size:11px; }
            .signature { margin-top:40px; text-align:right; font-weight:bold; color:#0d47a1; }
          </style>
          <style>
  .details-box {
    border: 2px solid #1a237e; /* professional navy blue */
    border-radius: 8px;
    padding: 15px 20px;
    margin-bottom: 20px;
    background: #f9f9fb;
    font-family: 'Segoe UI', Tahoma, sans-serif;
    font-size: 14px;
    line-height: 1.6;
    box-shadow: 0px 2px 6px rgba(0,0,0,0.1);
  }

  .details-box div {
    margin-bottom: 6px;
  }

  .details-box strong {
    color: #1a237e; /* dark professional color */
  }

  .details-header {
    background: #1a237e;
    color: #fff;
    font-weight: bold;
    font-size: 16px;
    padding: 6px 10px;
    margin: -15px -20px 10px -20px; 
    border-radius: 6px 6px 0 0;
  }
</style>
        </head>
        <body>
          <h1>TAX INVOICE</h1>

          <div class="company-box">
            <h2>VIVEK INDUSTRIES (BRANCH)</h2>
            <div>Mfrs: Grinder Stone & Spares</div>
            <div>Branch: D.No. 3/282/A, Foundry Complex, Arasur, Coimbatore - 641407</div>
            <div>H.O.: 95, Giriammankovil Street, Peelamedu, Coimbatore - 641004</div>
            <div><b>GSTIN:</b> 33AFPPV8284F1ZS</div>
          </div>

<div class="details-box">
  <div class="details-header">Invoice Details</div>
  <div><strong>No.:</strong> ${billNo} &nbsp;&nbsp;&nbsp;&nbsp; <strong>Date:</strong> ${billDate.toLocaleDateString()}</div>
  <div><strong>To M/s:</strong> ${clientName}</div>
  <div><strong>Party’s GSTIN:</strong> ${gstin}</div>
  <div><strong>Your Order No:</strong> ${orderNo} &nbsp;&nbsp;&nbsp;&nbsp; <strong>Dated:</strong> ${orderDate}</div>
  <div><strong>Our Despatch Note No:</strong> ${dispatchNo} &nbsp;&nbsp;&nbsp;&nbsp; <strong>Dated:</strong> ${dispatchDate}</div>
  <div><strong>Goods despatched per:</strong> Vehicle No: ${vehicleNo}</div>
  <div><strong>Under L.R./R.R. No:</strong> ${lrNo} &nbsp;&nbsp;&nbsp;&nbsp; <strong>Dated:</strong> ${lrDate} &nbsp;&nbsp;&nbsp;&nbsp; <strong>Freight Rs.:</strong> ${freight} &nbsp;&nbsp;&nbsp;&nbsp; Paid/To Pay</div>
  <div><strong>Documents forwarded through:</strong> ${documentsThrough}</div>
</div>
          <table>
            <tr>
              <th style="width:6%;">Sl. No</th>
              <th style="width:58%;">Description</th>
              <th style="width:12%;">Qty</th>
              <th style="width:12%;">Unit Price (₹)</th>
              <th style="width:12%;">Amount (₹)</th>
            </tr>
            ${itemRows}
          </table>

          <table class="totals" style="float:right; width:40%;">
            <tr><td>SUB TOTAL</td><td class="right">₹${subTotal.toFixed(2)}</td></tr>
            <tr><td>SGST 9%</td><td class="right">₹${(gst / 2).toFixed(2)}</td></tr>
            <tr><td>CGST 9%</td><td class="right">₹${(gst / 2).toFixed(2)}</td></tr>
            <tr><td><strong>Grand Total</strong></td><td class="right"><strong>₹${grandTotal.toFixed(2)}</strong></td></tr>
          </table>

          <div style="clear:both;"></div>

 <div class="amount-words">
 Rupees: ${toWords.convert(Math.round(grandTotal))}
 </div>

          <div class="footer">
            <strong>Terms & Conditions</strong>
            <div>1. Goods once sold, cannot be taken back.</div>
            <div>2. Our responsibility ceases after the goods have been delivered to the carriers.</div>
            <div>3. All disputes shall be settled at Coimbatore.</div>
            <div>4. No claims for breakage and shortage during transit entertained.</div>
            <div>5. Interest at 24% shall be charged on bills not paid within one month.</div>
          </div>

          <div class="signature">
            For VIVEK INDUSTRIES<br/><br/><br/>(Authorized Signatory)
          </div>
        </body>
      </html>
    `;

    const { uri } = await Print.printToFileAsync({ html });
    await Sharing.shareAsync(uri);
  };

  // Live totals for UI
  const { subTotal, gst, grandTotal } = calculateTotals();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Create Invoice</Text>

      {/* Compulsory Inputs */}
      <TextInput placeholder="Bill No *" style={styles.input} value={billNo} onChangeText={setBillNo} />

      <View style={{ marginBottom: 12 }}>
        <Button title={`Bill Date: ${billDate.toLocaleDateString()}`} onPress={() => setShowBillDate(true)} />
        {showBillDate && (
          <DateTimePicker
            value={billDate}
            mode="date"
            display="default"
            onChange={(e, selectedDate) => {
              setShowBillDate(false);
              if (selectedDate) setBillDate(selectedDate);
            }}
          />
        )}
      </View>

      <TextInput placeholder="Client Name *" style={styles.input} value={clientName} onChangeText={setClientName} />
      <TextInput placeholder="Party GSTIN *" style={styles.input} value={gstin} onChangeText={setGstin} />
      <TextInput placeholder="Vehicle No *" style={styles.input} value={vehicleNo} onChangeText={setVehicleNo} />

      {/* Optional order/dispatch inputs */}
      <TextInput placeholder="Order No" style={styles.input} value={orderNo} onChangeText={setOrderNo} />
      <TextInput placeholder="Order Date" style={styles.input} value={orderDate} onChangeText={setOrderDate} />
      <TextInput placeholder="Dispatch Note No" style={styles.input} value={dispatchNo} onChangeText={setDispatchNo} />
      <TextInput placeholder="Dispatch Date" style={styles.input} value={dispatchDate} onChangeText={setDispatchDate} />
      <TextInput placeholder="L.R./R.R. No" style={styles.input} value={lrNo} onChangeText={setLrNo} />
      <TextInput placeholder="L.R./R.R. Date" style={styles.input} value={lrDate} onChangeText={setLrDate} />
      <TextInput placeholder="Freight (Rs.)" style={styles.input} value={freight} onChangeText={setFreight} keyboardType="numeric" />
      <TextInput placeholder="Documents Forwarded Through" style={styles.input} value={documentsThrough} onChangeText={setDocumentsThrough} />

      {/* Multiple items input */}
      {items.map((it, index) => (
        <View key={index} style={styles.itemRow}>
          <Picker
            selectedValue={it.item}
            style={styles.itemPicker}
            onValueChange={(value) => updateItem(index, 'item', value)}
          >
            <Picker.Item label="2lt Tilting Grinder Stone Set (Bottom and Roller)" value="2lt Tilting Grinder Stone Set (Bottom and Roller)" />
            <Picker.Item label="2lt Tilting Grinder Stone for Bottom" value="2lt Tilting Grinder Stone for Bottom" />
            <Picker.Item label="2lt Tilting Grinder Stone for Roller" value="2lt Tilting Grinder Stone for Roller" />
          </Picker>

          <TextInput
            placeholder="Qty *"
            style={styles.itemInput}
            keyboardType="numeric"
            value={it.quantity}
            onChangeText={(val) => updateItem(index, 'quantity', val)}
          />

          <TextInput
            placeholder="Price *"
            style={styles.itemInput}
            keyboardType="numeric"
            value={it.price}
            onChangeText={(val) => updateItem(index, 'price', val)}
          />

          <View style={{ width: 48 }}>
            <Button title="❌" color="red" onPress={() => deleteItem(index)} />
          </View>
        </View>
      ))}

      <View style={{ marginBottom: 12 }}>
        <Button title="➕ Add More Items" onPress={addItem} />
      </View>

      {/* Live totals preview */}
      <View style={styles.totalsPreview}>
        <Text>Sub Total: ₹{subTotal.toFixed(2)}</Text>
        <Text>GST (18%): ₹{gst.toFixed(2)}</Text>
        <Text style={{ fontWeight: '700', color: '#0d47a1' }}>Grand Total: ₹{grandTotal.toFixed(2)}</Text>
      </View>

      <View style={{ marginVertical: 12 }}>
        <Button title="📄 Generate Invoice PDF" onPress={generatePDF} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 12, color: '#1a237e', textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 5, padding: 10, marginBottom: 10 },
  itemRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  itemPicker: { flex: 2, height: 50 },
  itemInput: { flex: 1, borderWidth: 1, borderColor: '#ccc', borderRadius: 5, padding: 8, marginLeft: 6, marginRight: 6 },
  totalsPreview: { borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 10, marginTop: 8 },
});
