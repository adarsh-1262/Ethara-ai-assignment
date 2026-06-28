import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Boxes,
  CheckCircle2,
  ClipboardList,
  Edit3,
  LayoutDashboard,
  PackagePlus,
  Plus,
  RefreshCw,
  Save,
  ShoppingCart,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { api } from './api.js';

const emptyProduct = { name: '', sku: '', price: '', quantity_in_stock: '' };
const emptyCustomer = { full_name: '', email: '', phone_number: '' };
const emptyOrder = { customer_id: '', items: [{ product_id: '', quantity: 1 }] };

const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

function formatMoney(value) {
  return money.format(Number(value || 0));
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <article className="stat-card">
      <div className="stat-icon">
        <Icon size={22} />
      </div>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
      </div>
    </article>
  );
}

function EmptyState({ children }) {
  return <div className="empty-state">{children}</div>;
}

function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [dashboard, setDashboard] = useState(null);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [productForm, setProductForm] = useState(emptyProduct);
  const [editingProductId, setEditingProductId] = useState(null);
  const [customerForm, setCustomerForm] = useState(emptyCustomer);
  const [orderForm, setOrderForm] = useState(emptyOrder);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Boxes },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'orders', label: 'Orders', icon: ClipboardList },
  ];

  const selectedProduct = useMemo(
    () => products.find((product) => product.id === Number(orderForm.items[0]?.product_id)),
    [orderForm.items, products],
  );

  const estimatedTotal = useMemo(() => {
    return orderForm.items.reduce((total, item) => {
      const product = products.find((entry) => entry.id === Number(item.product_id));
      return total + Number(product?.price || 0) * Number(item.quantity || 0);
    }, 0);
  }, [orderForm.items, products]);

  async function loadAll() {
    setLoading(true);
    try {
      const [dashboardData, productData, customerData, orderData] = await Promise.all([
        api.dashboard(),
        api.products.list(),
        api.customers.list(),
        api.orders.list(),
      ]);
      setDashboard(dashboardData);
      setProducts(productData);
      setCustomers(customerData);
      setOrders(orderData);
    } catch (error) {
      showNotice(error.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function showNotice(message, type = 'success') {
    setNotice({ message, type });
    window.clearTimeout(showNotice.timer);
    showNotice.timer = window.setTimeout(() => setNotice(null), 3600);
  }

  function resetProductForm() {
    setProductForm(emptyProduct);
    setEditingProductId(null);
  }

  async function submitProduct(event) {
    event.preventDefault();
    const payload = {
      ...productForm,
      price: Number(productForm.price),
      quantity_in_stock: Number(productForm.quantity_in_stock),
    };

    try {
      if (editingProductId) {
        await api.products.update(editingProductId, payload);
        showNotice('Product updated successfully');
      } else {
        await api.products.create(payload);
        showNotice('Product added successfully');
      }
      resetProductForm();
      await loadAll();
    } catch (error) {
      showNotice(error.message, 'error');
    }
  }

  function editProduct(product) {
    setEditingProductId(product.id);
    setProductForm({
      name: product.name,
      sku: product.sku,
      price: product.price,
      quantity_in_stock: product.quantity_in_stock,
    });
  }

  async function deleteProduct(id) {
    try {
      await api.products.delete(id);
      showNotice('Product deleted successfully');
      await loadAll();
    } catch (error) {
      showNotice(error.message, 'error');
    }
  }

  async function submitCustomer(event) {
    event.preventDefault();
    try {
      await api.customers.create(customerForm);
      setCustomerForm(emptyCustomer);
      showNotice('Customer added successfully');
      await loadAll();
    } catch (error) {
      showNotice(error.message, 'error');
    }
  }

  async function deleteCustomer(id) {
    try {
      await api.customers.delete(id);
      showNotice('Customer deleted successfully');
      await loadAll();
    } catch (error) {
      showNotice(error.message, 'error');
    }
  }

  function updateOrderItem(index, field, value) {
    setOrderForm((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    }));
  }

  function addOrderItem() {
    setOrderForm((current) => ({
      ...current,
      items: [...current.items, { product_id: '', quantity: 1 }],
    }));
  }

  function removeOrderItem(index) {
    setOrderForm((current) => ({
      ...current,
      items: current.items.filter((_, itemIndex) => itemIndex !== index),
    }));
  }

  async function submitOrder(event) {
    event.preventDefault();
    try {
      await api.orders.create({
        customer_id: Number(orderForm.customer_id),
        items: orderForm.items.map((item) => ({
          product_id: Number(item.product_id),
          quantity: Number(item.quantity),
        })),
      });
      setOrderForm(emptyOrder);
      showNotice('Order created and inventory updated');
      await loadAll();
    } catch (error) {
      showNotice(error.message, 'error');
    }
  }

  async function deleteOrder(id) {
    try {
      await api.orders.delete(id);
      setSelectedOrder(null);
      showNotice('Order cancelled and stock restored');
      await loadAll();
    } catch (error) {
      showNotice(error.message, 'error');
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <ShoppingCart size={24} />
          </div>
          <div>
            <strong>StockFlow</strong>
            <span>Inventory & Orders</span>
          </div>
        </div>

        <nav className="nav-list" aria-label="Primary">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={activeView === item.id ? 'active' : ''}
              type="button"
              onClick={() => setActiveView(item.id)}
            >
              <item.icon size={18} />
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">Operations Console</p>
            <h1>{navItems.find((item) => item.id === activeView)?.label}</h1>
          </div>
          <button className="secondary-button" type="button" onClick={loadAll}>
            <RefreshCw size={17} />
            Refresh
          </button>
        </header>

        {notice && (
          <div className={`notice ${notice.type}`}>
            {notice.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
            {notice.message}
          </div>
        )}

        {loading ? (
          <div className="loading">Loading inventory data...</div>
        ) : (
          <>
            {activeView === 'dashboard' && (
              <section className="view-stack">
                <div className="stats-grid">
                  <StatCard icon={Boxes} label="Total Products" value={dashboard?.total_products || 0} />
                  <StatCard icon={Users} label="Total Customers" value={dashboard?.total_customers || 0} />
                  <StatCard icon={ClipboardList} label="Total Orders" value={dashboard?.total_orders || 0} />
                  <StatCard
                    icon={AlertCircle}
                    label="Low Stock Items"
                    value={dashboard?.low_stock_products?.length || 0}
                  />
                </div>

                <section className="panel">
                  <div className="panel-heading">
                    <h2>Low Stock Products</h2>
                    <span>Quantity at or below 5</span>
                  </div>
                  {dashboard?.low_stock_products?.length ? (
                    <div className="table-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>Product</th>
                            <th>SKU</th>
                            <th>Price</th>
                            <th>Stock</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dashboard.low_stock_products.map((product) => (
                            <tr key={product.id}>
                              <td>{product.name}</td>
                              <td>{product.sku}</td>
                              <td>{formatMoney(product.price)}</td>
                              <td>
                                <span className="stock-chip danger">{product.quantity_in_stock}</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <EmptyState>No low stock products.</EmptyState>
                  )}
                </section>
              </section>
            )}

            {activeView === 'products' && (
              <section className="split-view">
                <form className="panel form-panel" onSubmit={submitProduct}>
                  <div className="panel-heading">
                    <h2>{editingProductId ? 'Update Product' : 'Add Product'}</h2>
                    <span>SKU values must be unique</span>
                  </div>
                  <label>
                    Product name
                    <input
                      required
                      value={productForm.name}
                      onChange={(event) => setProductForm({ ...productForm, name: event.target.value })}
                    />
                  </label>
                  <label>
                    SKU/code
                    <input
                      required
                      value={productForm.sku}
                      onChange={(event) => setProductForm({ ...productForm, sku: event.target.value })}
                    />
                  </label>
                  <div className="field-row">
                    <label>
                      Price
                      <input
                        required
                        min="0"
                        step="0.01"
                        type="number"
                        value={productForm.price}
                        onChange={(event) => setProductForm({ ...productForm, price: event.target.value })}
                      />
                    </label>
                    <label>
                      Stock
                      <input
                        required
                        min="0"
                        type="number"
                        value={productForm.quantity_in_stock}
                        onChange={(event) =>
                          setProductForm({ ...productForm, quantity_in_stock: event.target.value })
                        }
                      />
                    </label>
                  </div>
                  <div className="button-row">
                    <button className="primary-button" type="submit">
                      {editingProductId ? <Save size={17} /> : <PackagePlus size={17} />}
                      {editingProductId ? 'Save Product' : 'Add Product'}
                    </button>
                    {editingProductId && (
                      <button className="secondary-button" type="button" onClick={resetProductForm}>
                        <X size={17} />
                        Cancel
                      </button>
                    )}
                  </div>
                </form>

                <section className="panel list-panel">
                  <div className="panel-heading">
                    <h2>Product List</h2>
                    <span>{products.length} products</span>
                  </div>
                  {products.length ? (
                    <div className="table-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>SKU</th>
                            <th>Price</th>
                            <th>Stock</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {products.map((product) => (
                            <tr key={product.id}>
                              <td>{product.name}</td>
                              <td>{product.sku}</td>
                              <td>{formatMoney(product.price)}</td>
                              <td>
                                <span className={`stock-chip ${product.quantity_in_stock <= 5 ? 'danger' : ''}`}>
                                  {product.quantity_in_stock}
                                </span>
                              </td>
                              <td>
                                <div className="icon-actions">
                                  <button type="button" title="Edit product" onClick={() => editProduct(product)}>
                                    <Edit3 size={16} />
                                  </button>
                                  <button type="button" title="Delete product" onClick={() => deleteProduct(product.id)}>
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <EmptyState>No products created yet.</EmptyState>
                  )}
                </section>
              </section>
            )}

            {activeView === 'customers' && (
              <section className="split-view">
                <form className="panel form-panel" onSubmit={submitCustomer}>
                  <div className="panel-heading">
                    <h2>Add Customer</h2>
                    <span>Email addresses must be unique</span>
                  </div>
                  <label>
                    Full name
                    <input
                      required
                      value={customerForm.full_name}
                      onChange={(event) => setCustomerForm({ ...customerForm, full_name: event.target.value })}
                    />
                  </label>
                  <label>
                    Email address
                    <input
                      required
                      type="email"
                      value={customerForm.email}
                      onChange={(event) => setCustomerForm({ ...customerForm, email: event.target.value })}
                    />
                  </label>
                  <label>
                    Phone number
                    <input
                      required
                      minLength="3"
                      value={customerForm.phone_number}
                      onChange={(event) => setCustomerForm({ ...customerForm, phone_number: event.target.value })}
                    />
                  </label>
                  <button className="primary-button" type="submit">
                    <UserPlus size={17} />
                    Add Customer
                  </button>
                </form>

                <section className="panel list-panel">
                  <div className="panel-heading">
                    <h2>Customer List</h2>
                    <span>{customers.length} customers</span>
                  </div>
                  {customers.length ? (
                    <div className="table-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {customers.map((customer) => (
                            <tr key={customer.id}>
                              <td>{customer.full_name}</td>
                              <td>{customer.email}</td>
                              <td>{customer.phone_number}</td>
                              <td>
                                <div className="icon-actions">
                                  <button
                                    type="button"
                                    title="Delete customer"
                                    onClick={() => deleteCustomer(customer.id)}
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <EmptyState>No customers created yet.</EmptyState>
                  )}
                </section>
              </section>
            )}

            {activeView === 'orders' && (
              <section className="split-view">
                <form className="panel form-panel" onSubmit={submitOrder}>
                  <div className="panel-heading">
                    <h2>Create Order</h2>
                    <span>Totals are finalized by the backend</span>
                  </div>
                  <label>
                    Customer
                    <select
                      required
                      value={orderForm.customer_id}
                      onChange={(event) => setOrderForm({ ...orderForm, customer_id: event.target.value })}
                    >
                      <option value="">Select customer</option>
                      {customers.map((customer) => (
                        <option key={customer.id} value={customer.id}>
                          {customer.full_name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="order-lines">
                    {orderForm.items.map((item, index) => (
                      <div className="order-line" key={`${index}-${item.product_id}`}>
                        <label>
                          Product
                          <select
                            required
                            value={item.product_id}
                            onChange={(event) => updateOrderItem(index, 'product_id', event.target.value)}
                          >
                            <option value="">Select product</option>
                            {products.map((product) => (
                              <option key={product.id} value={product.id}>
                                {product.name} ({product.quantity_in_stock} left)
                              </option>
                            ))}
                          </select>
                        </label>
                        <label>
                          Qty
                          <input
                            required
                            min="1"
                            type="number"
                            value={item.quantity}
                            onChange={(event) => updateOrderItem(index, 'quantity', event.target.value)}
                          />
                        </label>
                        {orderForm.items.length > 1 && (
                          <button
                            className="line-remove"
                            type="button"
                            title="Remove product"
                            onClick={() => removeOrderItem(index)}
                          >
                            <X size={16} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="order-summary">
                    <span>{selectedProduct ? `${selectedProduct.name} selected` : 'Order total estimate'}</span>
                    <strong>{formatMoney(estimatedTotal)}</strong>
                  </div>

                  <div className="button-row">
                    <button className="secondary-button" type="button" onClick={addOrderItem}>
                      <Plus size={17} />
                      Add Item
                    </button>
                    <button className="primary-button" type="submit">
                      <ShoppingCart size={17} />
                      Create Order
                    </button>
                  </div>
                </form>

                <section className="panel list-panel">
                  <div className="panel-heading">
                    <h2>Orders</h2>
                    <span>{orders.length} orders</span>
                  </div>
                  {orders.length ? (
                    <div className="table-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>Order</th>
                            <th>Customer</th>
                            <th>Items</th>
                            <th>Total</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {orders.map((order) => (
                            <tr key={order.id}>
                              <td>#{order.id}</td>
                              <td>{order.customer.full_name}</td>
                              <td>{order.items.length}</td>
                              <td>{formatMoney(order.total_amount)}</td>
                              <td>
                                <div className="button-row compact">
                                  <button className="secondary-button" type="button" onClick={() => setSelectedOrder(order)}>
                                    View
                                  </button>
                                  <button className="danger-button" type="button" onClick={() => deleteOrder(order.id)}>
                                    <Trash2 size={16} />
                                    Cancel
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <EmptyState>No orders created yet.</EmptyState>
                  )}
                </section>
              </section>
            )}
          </>
        )}
      </main>

      {selectedOrder && (
        <div className="modal-backdrop" role="presentation" onClick={() => setSelectedOrder(null)}>
          <section className="modal" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <div>
                <p className="eyebrow">Order #{selectedOrder.id}</p>
                <h2>{selectedOrder.customer.full_name}</h2>
              </div>
              <button type="button" title="Close order details" onClick={() => setSelectedOrder(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Qty</th>
                    <th>Unit</th>
                    <th>Line Total</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedOrder.items.map((item) => (
                    <tr key={item.id}>
                      <td>{item.product.name}</td>
                      <td>{item.quantity}</td>
                      <td>{formatMoney(item.unit_price)}</td>
                      <td>{formatMoney(item.line_total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="modal-total">
              <span>Total amount</span>
              <strong>{formatMoney(selectedOrder.total_amount)}</strong>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default App;
