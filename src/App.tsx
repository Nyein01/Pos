/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Plus, 
  Trash2, 
  Receipt, 
  Share2, 
  Download, 
  Droplets, 
  Beer, 
  User,
  CheckCircle2,
  QrCode,
  X
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface VoucherItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface Voucher {
  id: string;
  items: VoucherItem[];
  total: number;
  createdAt: Date;
  createdBy: string;
}

export default function App() {
  const [items, setItems] = useState<VoucherItem[]>([]);
  const [newItemName, setNewItemName] = useState("");
  const [newItemPrice, setNewItemPrice] = useState("");
  const [newItemQty, setNewItemQty] = useState("1");
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [showVoucher, setShowVoucher] = useState<Voucher | null>(null);
  const [isSharing, setIsSharing] = useState(false);

  const userName = "Delvin";

  // Load history from local storage
  useEffect(() => {
    const saved = localStorage.getItem("songkran_vouchers");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setVouchers(parsed.map((v: any) => ({ ...v, createdAt: new Date(v.createdAt) })));
      } catch (e) {
        console.error("Failed to parse vouchers", e);
      }
    }
  }, []);

  // Save history to local storage
  useEffect(() => {
    localStorage.setItem("songkran_vouchers", JSON.stringify(vouchers));
  }, [vouchers]);

  const addItem = () => {
    if (!newItemName || !newItemPrice) return;
    
    const item: VoucherItem = {
      id: Math.random().toString(36).substr(2, 9),
      name: newItemName,
      price: parseFloat(newItemPrice),
      quantity: parseInt(newItemQty) || 1,
    };
    
    setItems([...items, item]);
    setNewItemName("");
    setNewItemPrice("");
    setNewItemQty("1");
  };

  const removeItem = (id: string) => {
    setItems(items.filter(i => i.id !== id));
  };

  const calculateTotal = () => {
    return items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  };

  const generateVoucher = () => {
    if (items.length === 0) return;
    
    const voucher: Voucher = {
      id: `VCH-${Date.now().toString().slice(-6)}`,
      items: [...items],
      total: calculateTotal(),
      createdAt: new Date(),
      createdBy: userName,
    };
    
    setVouchers([voucher, ...vouchers]);
    setShowVoucher(voucher);
    setItems([]);
  };

  const deleteVoucher = (id: string) => {
    setVouchers(vouchers.filter(v => v.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#f0f9ff] text-slate-900 font-sans selection:bg-cyan-200">
      {/* Header with Songkran Vibe */}
      <header className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white p-6 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-20 transform rotate-12">
          <Droplets size={120} />
        </div>
        <div className="max-w-4xl mx-auto relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <Beer className="text-yellow-300" />
            <h1 className="text-3xl font-bold tracking-tight">Songkran Bar Digital Voucher</h1>
          </div>
          <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
            <p className="text-cyan-100 flex items-center gap-2">
              <User size={16} /> Created for <span className="font-semibold text-white">{userName}</span>
            </p>
            <Badge className="bg-white/20 text-white border-none w-fit">
              မင်္ဂလာပါ Delvin! ရေစိုမှာ မပူနဲ့တော့
            </Badge>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Section */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-2 border-cyan-100 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-cyan-700">
                <Plus size={20} /> Add Items
              </CardTitle>
              <CardDescription>Enter the drinks or food ordered by the customer.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-2 space-y-2">
                  <Label htmlFor="item-name">Item Name</Label>
                  <Input 
                    id="item-name" 
                    placeholder="e.g. Chang Beer, Som Tum" 
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addItem()}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="item-price">Price (฿)</Label>
                  <Input 
                    id="item-price" 
                    type="number" 
                    placeholder="0.00" 
                    value={newItemPrice}
                    onChange={(e) => setNewItemPrice(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addItem()}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="item-qty">Qty</Label>
                  <Input 
                    id="item-qty" 
                    type="number" 
                    value={newItemQty}
                    onChange={(e) => setNewItemQty(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addItem()}
                  />
                </div>
              </div>
              <Button 
                onClick={addItem} 
                className="w-full bg-cyan-600 hover:bg-cyan-700 transition-all"
              >
                Add to List
              </Button>
            </CardContent>
          </Card>

          {/* Current Order Table */}
          <Card className="border-2 border-cyan-100 overflow-hidden shadow-sm">
            <CardHeader className="bg-slate-50 border-b">
              <CardTitle className="text-sm font-semibold uppercase tracking-wider text-slate-500">Current Order</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-center">Qty</TableHead>
                    <TableHead className="text-right">Subtotal</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <AnimatePresence mode="popLayout">
                    {items.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-slate-400 italic">
                          No items added yet.
                        </TableCell>
                      </TableRow>
                    ) : (
                      items.map((item) => (
                        <motion.tr 
                          key={item.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="group"
                        >
                          <TableCell className="font-medium">{item.name}</TableCell>
                          <TableCell className="text-right">฿{item.price.toFixed(2)}</TableCell>
                          <TableCell className="text-center">{item.quantity}</TableCell>
                          <TableCell className="text-right font-semibold">฿{(item.price * item.quantity).toFixed(2)}</TableCell>
                          <TableCell>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => removeItem(item.id)}
                              className="text-slate-300 hover:text-red-500 transition-colors"
                            >
                              <Trash2 size={16} />
                            </Button>
                          </TableCell>
                        </motion.tr>
                      ))
                    )}
                  </AnimatePresence>
                </TableBody>
                {items.length > 0 && (
                  <TableFooter className="bg-cyan-50/50">
                    <TableRow>
                      <TableCell colSpan={3} className="font-bold text-cyan-800">Total Amount</TableCell>
                      <TableCell className="text-right font-bold text-xl text-cyan-900">฿{calculateTotal().toFixed(2)}</TableCell>
                      <TableCell></TableCell>
                    </TableRow>
                  </TableFooter>
                )}
              </Table>
            </CardContent>
            <CardFooter className="p-4 bg-slate-50 border-t">
              <Button 
                disabled={items.length === 0}
                onClick={generateVoucher}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-6 text-lg shadow-md"
              >
                <Receipt className="mr-2" /> Generate Digital Voucher
              </Button>
            </CardFooter>
          </Card>
        </div>

        {/* History Section */}
        <div className="space-y-6">
          <Card className="border-2 border-blue-100 shadow-sm h-full flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-700">
                <Receipt size={20} /> Recent Vouchers
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-grow">
              <ScrollArea className="h-[500px] pr-4">
                <div className="space-y-3">
                  {vouchers.length === 0 ? (
                    <div className="text-center py-12 text-slate-400">
                      <p>No history yet.</p>
                    </div>
                  ) : (
                    vouchers.map((v) => (
                      <div 
                        key={v.id} 
                        className="p-3 border rounded-lg hover:border-blue-300 transition-all cursor-pointer bg-white group relative"
                        onClick={() => setShowVoucher(v)}
                      >
                        <div className="flex justify-between items-start mb-1">
                          <span className="font-mono text-xs font-bold text-blue-600">{v.id}</span>
                          <span className="text-[10px] text-slate-400">{format(v.createdAt, "HH:mm")}</span>
                        </div>
                        <div className="flex justify-between items-end">
                          <div>
                            <p className="text-sm font-semibold">฿{v.total.toFixed(2)}</p>
                            <p className="text-[10px] text-slate-500">{v.items.length} items</p>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-6 w-6 opacity-0 group-hover:opacity-100 text-red-300 hover:text-red-500"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteVoucher(v.id);
                            }}
                          >
                            <X size={12} />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Digital Voucher Dialog */}
      <Dialog open={!!showVoucher} onOpenChange={(open) => !open && setShowVoucher(null)}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden border-none bg-transparent shadow-none">
          <div className="bg-white rounded-2xl overflow-hidden shadow-2xl">
            {/* Voucher Header */}
            <div className="bg-cyan-600 p-6 text-white text-center relative">
              <div className="absolute top-0 left-0 w-full h-1 bg-white/20 flex justify-around">
                {[...Array(20)].map((_, i) => <div key={i} className="w-2 h-2 bg-white rounded-full -mt-1" />)}
              </div>
              <h2 className="text-2xl font-black tracking-tighter uppercase italic">SONGKRAN BAR</h2>
              <p className="text-xs opacity-80">Bangkok, Thailand • Water Festival 2026</p>
              <Badge variant="secondary" className="mt-2 bg-white/20 text-white border-none">DIGITAL RECEIPT</Badge>
            </div>

            {/* Voucher Body */}
            <div className="p-6 space-y-4 bg-[url('https://www.transparenttextures.com/patterns/paper-fibers.png')]">
              <div className="flex justify-between text-xs font-mono text-slate-500">
                <span>VOUCHER: {showVoucher?.id}</span>
                <span>{showVoucher && format(showVoucher.createdAt, "MMM dd, yyyy HH:mm")}</span>
              </div>
              
              <Separator />
              
              <div className="space-y-2">
                {showVoucher?.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span>{item.quantity}x {item.name}</span>
                    <span className="font-mono">฿{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              
              <Separator className="border-dashed" />
              
              <div className="flex justify-between items-center py-2">
                <span className="text-lg font-bold">TOTAL</span>
                <span className="text-2xl font-black text-cyan-700">฿{showVoucher?.total.toFixed(2)}</span>
              </div>

              <div className="flex flex-col items-center justify-center py-4 space-y-4">
                <div className="p-3 bg-white border-2 border-slate-100 rounded-xl shadow-inner">
                  {showVoucher && (
                    <QRCodeSVG 
                      value={`Voucher: ${showVoucher.id}\nTotal: ฿${showVoucher.total}\nItems: ${showVoucher.items.map(i => i.name).join(", ")}`}
                      size={120}
                      level="H"
                      includeMargin={false}
                    />
                  )}
                </div>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Scan to Verify</p>
              </div>

              <div className="text-center space-y-1">
                <p className="text-sm font-medium text-slate-700 italic">Thank you for celebrating with us!</p>
                <p className="text-[10px] text-slate-400">Generated by <span className="font-bold text-cyan-600">{userName}</span></p>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-4 bg-slate-50 flex gap-2">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => {
                  setIsSharing(true);
                  setTimeout(() => setIsSharing(false), 2000);
                }}
              >
                {isSharing ? <CheckCircle2 className="mr-2 text-green-500" /> : <Share2 className="mr-2" />}
                {isSharing ? "Shared!" : "Share Link"}
              </Button>
              <Button className="flex-1 bg-cyan-600 hover:bg-cyan-700">
                <Download className="mr-2" /> Save Image
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Floating Water Drops Decoration */}
      <div className="fixed bottom-4 right-4 pointer-events-none opacity-40">
        <motion.div
          animate={{ 
            y: [0, -10, 0],
            rotate: [0, 5, -5, 0]
          }}
          transition={{ 
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <Droplets size={48} className="text-cyan-400" />
        </motion.div>
      </div>
    </div>
  );
}
