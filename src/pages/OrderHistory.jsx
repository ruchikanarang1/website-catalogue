import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Package, ChevronDown, ChevronUp, Filter, Loader2, ShoppingBag, Repeat, CheckCircle, Clock, Truck, ClipboardList, XCircle } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useNavigate } from 'react-router-dom';

// Safely convert any value to a display string (guards against objects like {code, type})
const safeStr = (val) => {
  if (val === null || val === undefined) return '';
  if (typeof val === 'object') return JSON.stringify(val);
  return String(val);
};

// Order lifecycle stages — maps DB status to stepper index
const LIFECYCLE_STEPS = [
  {
    key: 'on_hold',
    label: 'Order Saved',
    description: 'Your order has been saved for review',
    icon: ClipboardList,
    matchStatuses: ['on_hold']
  },
  {
    key: 'pending',
    label: 'Order Placed',
    description: 'Your order has been received by the team',
    icon: Package,
    matchStatuses: ['pending', 'received']
  },
  {
    key: 'out_for_delivery',
    label: 'Out for Delivery',
    description: 'Your order is on its way to you',
    icon: Truck,
    matchStatuses: ['out_for_delivery', 'sent']
  },
  {
    key: 'completed',
    label: 'Delivered',
    description: 'Order has been delivered successfully',
    icon: CheckCircle,
    matchStatuses: ['completed', 'payment_received']
  }
];

const CANCELLED_STEP = {
  key: 'cancelled',
  label: 'Cancelled',
  description: 'This order has been cancelled',
  icon: XCircle,
  matchStatuses: ['cancelled']
};

// Returns { steps, activeIndex } for a given order status
const getLifecycleState = (status) => {
  if (status === 'cancelled') {
    return { steps: LIFECYCLE_STEPS, activeIndex: -1, cancelled: true };
  }
  // Find which step index is currently active
  const activeIndex = LIFECYCLE_STEPS.findIndex(s => s.matchStatuses.includes(status));
  return { steps: LIFECYCLE_STEPS, activeIndex: activeIndex === -1 ? 1 : activeIndex, cancelled: false };
};

export default function OrderHistory() {
  const { profile } = useAuth();
  const { addBulkItems } = useCart();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [holdToast, setHoldToast] = useState(null); // { count, orderId }

  const orange = 'var(--oxblood, #612C25)';
  const navy = 'var(--ink, #281713)';
  const ORDERS_PER_PAGE = 20;

  useEffect(() => {
    if (profile) {
      loadOrders();
    }
  }, [profile, statusFilter, page]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('orders')
        .select('*', { count: 'exact' })
        .eq('customer_email', profile.email)
        .order('created_at', { ascending: false })
        .range((page - 1) * ORDERS_PER_PAGE, page * ORDERS_PER_PAGE - 1);

      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }

      const { data, error, count } = await query;

      if (error) {
        console.error('Supabase error loading orders:', error);
        throw error;
      }

      setOrders(data || []);
      setHasMore(count > page * ORDERS_PER_PAGE);

      // Show toast if any orders are on hold
      const holdOrders = (data || []).filter(o => o.status === 'on_hold');
      if (holdOrders.length > 0) {
        setHoldToast({ count: holdOrders.length, orderId: holdOrders[0].id });
        // Auto-dismiss after 6s
        setTimeout(() => setHoldToast(null), 6000);
      }
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRepeatOrder = (e, order) => {
    e.stopPropagation();
    if (!order.items || order.items.length === 0) return;

    const itemsToAdd = order.items.map(item => ({
      product: {
        id: item.product_id || item.id,
        name: item.product_name || item.name,
        price: item.unit_price || item.price || 0,
        category: item.category || ''
      },
      size: item.selectedSize || item.size || '',
      quantity: item.quantity,
      unit: item.selectedUnit || item.unit || 'pieces'
    }));
    addBulkItems(itemsToAdd);
    navigate('/cart');
  };

  const handlePlaceOnHoldOrder = async (e, order) => {
    e.stopPropagation();
    setLoading(true);
    try {
      const { data: updatedOrder, error } = await supabase
        .from('orders')
        .update({ status: 'pending' })
        .eq('id', order.id)
        .select()
        .single();

      if (error) throw error;

      let companyName = 'Poonam Steel';
      try {
        const { data: compData } = await supabase
          .from('companies')
          .select('name')
          .eq('id', order.company_id)
          .single();
        if (compData?.name) {
          companyName = compData.name;
        }
      } catch (errCompany) {
        console.error('Error fetching company details for WhatsApp:', errCompany);
      }

      try {
        const orderIdShort = order.order_number || `#${order.id.slice(0, 8)}`;
        await supabase.functions.invoke('send-whatsapp', {
          body: {
            company_id: order.company_id,
            to: order.customer_phone || profile?.phone || '',
            template_name: 'order_received',
            components: [
              order.customer_name || profile?.name || 'Customer',
              orderIdShort,
              companyName,
              'for order details check : poonamsteel.in/orders'
            ]
          }
        });
        console.log('[WhatsApp Success] Placed order notification triggered successfully');
      } catch (wsErr) {
        console.error('[WhatsApp Error] Failed to trigger placed order notification:', wsErr);
      }

      await loadOrders();
    } catch (err) {
      console.error('Failed to place on hold order:', err);
      alert('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleOrderDetails = (orderId) => {
    setSelectedOrder(selectedOrder === orderId ? null : orderId);
  };
  const getStatusColor = (status) => {
    const colors = {
      pending: '#f59e0b',
      processing: '#6B7280',
      completed: '#10b981',
      cancelled: '#ef4444',
      on_hold: '#a855f7'
    };
    return colors[status] || '#64748b';
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: 'Pending',
      processing: 'Processing',
      completed: 'Completed',
      cancelled: 'Cancelled',
      on_hold: 'On Hold'
    };
    return labels[status] || status;
  };
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--paper, #FAF7F2)',
      paddingTop: '80px'
    }}>
      <div style={{
        maxWidth: '1000px',
        margin: '0 auto',
        padding: '4rem 2rem'
      }}>
        {/* Header */}
        <div style={{
          textAlign: 'center',
          marginBottom: '3rem'
        }}>
          <div style={{
            width: '72px',
            height: '72px',
            background: 'rgba(97, 44, 37, 0.1)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.25rem'
          }}>
            <ShoppingBag size={34} color="var(--oxblood, #612C25)" />
          </div>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2.1rem, 4vw, 2.75rem)',
            fontWeight: 600,
            color: 'var(--ink, #281713)',
            margin: '0 0 0.4rem'
          }}>
            Order History
          </h1>
          <p style={{
            fontSize: '0.95rem',
            color: 'rgba(40, 23, 19, 0.65)',
            margin: 0
          }}>
            View and track your past orders
          </p>
        </div>

        {/* Status Filter */}
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '1rem',
          marginBottom: '2rem',
          border: '1px solid #E6DFD5',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          flexWrap: 'wrap'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            color: '#64748b',
            fontSize: '0.9rem',
            fontWeight: 600
          }}>
            <Filter size={18} />
            Filter:
          </div>
          <div style={{
            display: 'flex',
            gap: '0.5rem',
            flexWrap: 'wrap'
          }}>
            {['all', 'pending', 'on_hold', 'processing', 'completed', 'cancelled'].map(status => (
              <button
                key={status}
                onClick={() => {
                  setStatusFilter(status);
                  setPage(1);
                }}
                style={{
                  padding: '0.4rem 0.9rem',
                  borderRadius: '999px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  border: `1.5px solid ${statusFilter === status ? orange : '#E6DFD5'}`,
                  background: statusFilter === status ? orange : 'white',
                  color: statusFilter === status ? 'white' : '#64748b',
                  transition: 'all 0.15s',
                  textTransform: 'capitalize'
                }}
              >
                {status === 'all' ? 'All Orders' : getStatusLabel(status)}
              </button>
            ))}
          </div>
        </div>

        {/* Orders List */}
        {loading ? (
          <div style={{
            textAlign: 'center',
            padding: '4rem',
            color: '#94a3b8'
          }}>
            <Loader2
              size={32}
              style={{
                animation: 'spin 1s linear infinite',
                marginBottom: '1rem'
              }}
            />
            <p>Loading orders…</p>
          </div>
        ) : orders.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '6rem 2rem',
            color: '#94a3b8',
            background: 'white',
            borderRadius: '16px',
            border: '1px solid #E6DFD5'
          }}>
            <Package size={48} style={{ marginBottom: '1rem', opacity: 0.4 }} />
            <h3 style={{ color: '#64748b', margin: '0 0 0.5rem' }}>No orders found</h3>
            <p style={{ fontSize: '0.9rem', margin: 0 }}>
              {statusFilter !== 'all'
                ? `No ${statusFilter} orders yet`
                : 'You haven\'t placed any orders yet'}
            </p>
          </div>
        ) : (
          <>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem'
            }}>
              {orders.map(order => (
                <div
                  key={order.id}
                  style={{
                    background: 'white',
                    borderRadius: '12px',
                    border: '1px solid #E6DFD5',
                    overflow: 'hidden',
                    transition: 'box-shadow 0.2s'
                  }}
                >
                  {/* Order Header */}
                  <div
                    onClick={() => toggleOrderDetails(order.id)}
                    style={{
                      padding: '1.5rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem',
                      flexWrap: 'wrap'
                    }}
                  >
                    <div style={{ flex: 1, minWidth: '200px' }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        marginBottom: '0.5rem'
                      }}>
                        <span style={{
                          fontSize: '0.92rem',
                          fontWeight: 700,
                          color: 'var(--ink, #281713)'
                        }}>
                          {order.order_number || `Order #${order.id.slice(0, 8)}`}
                        </span>
                        <span style={{
                          padding: '0.25rem 0.75rem',
                          borderRadius: '999px',
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          background: `${getStatusColor(order.status)}20`,
                          color: getStatusColor(order.status)
                        }}>
                          {getStatusLabel(order.status)}
                        </span>
                      </div>
                      <div style={{
                        fontSize: '0.8rem',
                        color: '#64748b'
                      }}>
                        {formatDate(order.created_at)}
                      </div>
                    </div>

                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1.5rem'
                    }}>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{
                          fontSize: '0.75rem',
                          color: '#94a3b8',
                          marginBottom: '0.25rem'
                        }}>
                          Total
                        </div>
                        <div style={{
                          fontSize: '1.1rem',
                          fontWeight: 800,
                          color: orange
                        }}>
                          {(order.total || order.total_amount) > 0
                            ? `₹${(order.total || order.total_amount).toLocaleString('en-IN')}`
                            : 'Quote Based'}
                        </div>
                      </div>

                      <div style={{
                        fontSize: '0.75rem',
                        color: '#94a3b8',
                        textAlign: 'center'
                      }}>
                        <div style={{ fontWeight: 700, fontSize: '1rem', color: navy }}>
                          {order.items?.length || 0}
                        </div>
                        items
                      </div>

                       {order.status === 'on_hold' ? (
                        <button
                          onClick={(e) => handlePlaceOnHoldOrder(e, order)}
                          style={{
                            background: '#10b981',
                            color: 'white',
                            border: '1px solid #10b981',
                            borderRadius: '6px',
                            padding: '0.4rem 0.8rem',
                            fontSize: '0.8rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            transition: 'all 0.2s',
                            textTransform: 'uppercase'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = '#059669';
                            e.currentTarget.style.borderColor = '#059669';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = '#10b981';
                            e.currentTarget.style.borderColor = '#10b981';
                          }}
                        >
                          Place Order
                        </button>
                      ) : (
                        <button
                          onClick={(e) => handleRepeatOrder(e, order)}
                          style={{
                            background: 'white',
                            color: orange,
                            border: `1px solid ${orange}`,
                            borderRadius: '6px',
                            padding: '0.4rem 0.8rem',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            transition: 'all 0.2s',
                            textTransform: 'uppercase'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = orange;
                            e.currentTarget.style.color = 'white';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'white';
                            e.currentTarget.style.color = orange;
                          }}
                        >
                          <Repeat size={14} />
                          Repeat
                        </button>
                      )}

                      {selectedOrder === order.id ? (
                        <ChevronUp size={20} color={orange} />
                      ) : (
                        <ChevronDown size={20} color="#94a3b8" />
                      )}
                    </div>
                  </div>

                  {/* Order Details (Expanded) */}
                  {selectedOrder === order.id && (
                    <div style={{
                      borderTop: '1px solid #E6DFD5',
                      padding: '1.5rem',
                      background: '#f8fafc'
                    }}>
                      {/* ── Order Lifecycle Stepper ── */}
                      {(() => {
                        const { steps, activeIndex, cancelled } = getLifecycleState(order.status);
                        return (
                          <>
                          {/* Items Ordered (shown first so products are immediately visible) */}
                          {order.items && order.items.length > 0 && (
                            <div style={{
                              background: 'white',
                              borderRadius: '12px',
                              padding: '1.25rem',
                              marginBottom: '1rem',
                              border: '1px solid var(--line, #E6DFD5)'
                            }}>
                              <h4 style={{
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                color: 'var(--oxblood, #612C25)',
                                textTransform: 'uppercase',
                                letterSpacing: '0.08em',
                                margin: '0 0 0.85rem'
                              }}>
                                Items Ordered ({order.items.length})
                              </h4>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {order.items.map((item, idx) => (
                                  <div key={idx} style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '0.55rem 0.75rem',
                                    background: 'var(--paper, #FAF7F2)',
                                    borderRadius: '8px',
                                    border: '1px solid var(--line, #E6DFD5)',
                                    fontSize: '0.85rem',
                                    color: 'var(--ink, #281713)'
                                  }}>
                                    <span style={{ fontWeight: 600 }}>
                                      {safeStr(item.name || item.product_name || 'Product')}
                                      {item.size ? ` (${safeStr(item.size)})` : ''}
                                    </span>
                                    <span style={{ fontWeight: 600, color: 'rgba(40, 23, 19, 0.7)' }}>
                                      Qty: {safeStr(item.quantity || 1)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          <div style={{
                            background: 'white',
                            borderRadius: '12px',
                            padding: '1.5rem',
                            marginBottom: '1.25rem',
                            border: '1px solid var(--line, #E6DFD5)'
                          }}>
                            <h4 style={{
                              fontSize: '0.8rem',
                              fontWeight: 700,
                              color: '#94a3b8',
                              textTransform: 'uppercase',
                              letterSpacing: '0.08em',
                              margin: '0 0 1.25rem'
                            }}>
                              Order Status
                            </h4>

                            {cancelled && (
                              <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.75rem',
                                padding: '0.75rem 1rem',
                                background: '#fef2f2',
                                borderRadius: '8px',
                                border: '1px solid #fecaca',
                                marginBottom: '1rem'
                              }}>
                                <XCircle size={20} color="#ef4444" />
                                <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#dc2626' }}>
                                  This order has been cancelled
                                </span>
                              </div>
                            )}

                            {steps.map((step, idx) => {
                              const isCompleted = !cancelled && idx < activeIndex;
                              const isActive    = !cancelled && idx === activeIndex;
                              const isPending   = cancelled  || idx > activeIndex;
                              const StepIcon    = step.icon;
                              const isLast      = idx === steps.length - 1;

                              const stateClass = isCompleted ? 'completed' : isActive ? 'active' : 'pending';
                              const circleStyle = {
                                width: '40px',
                                height: '40px',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                                zIndex: 2,
                                ...(isCompleted
                                  ? { background: navy, color: 'white' }
                                  : isActive
                                  ? { border: `2px solid ${navy}`, background: 'white', color: navy }
                                  : { border: '2px solid #E6DFD5', background: 'white', color: '#94a3b8' })
                              };

                              // Find timestamp from status_history if available
                              const historyEntry = order.status_history?.find(h =>
                                step.matchStatuses.includes(h.status)
                              );
                              const stepTime = historyEntry?.timestamp
                                ? new Date(historyEntry.timestamp).toLocaleDateString('en-IN', {
                                    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                                  })
                                : (isActive && order.updated_at)
                                ? new Date(order.updated_at).toLocaleDateString('en-IN', {
                                    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                                  })
                                : null;

                              return (
                                <div key={step.key} style={{
                                  display: 'flex',
                                  marginBottom: isLast ? 0 : '2rem',
                                  position: 'relative'
                                }}>
                                  {/* Vertical connector line */}
                                  {!isLast && (
                                    <div style={{
                                      position: 'absolute',
                                      left: '19px',
                                      top: '40px',
                                      bottom: '-2rem',
                                      width: '2px',
                                      background: isCompleted ? navy : '#E6DFD5',
                                      zIndex: 1
                                    }} />
                                  )}

                                  {/* Circle */}
                                  <div style={circleStyle}>
                                    {isCompleted
                                      ? <CheckCircle size={18} />
                                      : <StepIcon size={18} />
                                    }
                                  </div>

                                  {/* Content */}
                                  <div style={{ flex: 1, marginLeft: '1rem', paddingTop: '8px' }}>
                                    <div style={{
                                      fontWeight: 600,
                                      fontSize: '0.9rem',
                                      color: isActive || isCompleted ? navy : '#94a3b8',
                                      marginBottom: '2px'
                                    }}>
                                      {step.label}
                                    </div>
                                    {(isActive || isCompleted) && (
                                      <span style={{
                                        fontSize: '0.72rem',
                                        display: 'inline-block',
                                        padding: '2px 8px',
                                        borderRadius: '12px',
                                        marginTop: '2px',
                                        ...(isCompleted
                                          ? { background: '#dcfce7', color: '#166534' }
                                          : { background: '#dbeafe', color: '#1d4ed8' })
                                      }}>
                                        {isCompleted ? 'Completed' : 'In Progress'}
                                      </span>
                                    )}
                                    {isPending && !cancelled && (
                                      <span style={{
                                        fontSize: '0.72rem',
                                        display: 'inline-block',
                                        padding: '2px 8px',
                                        borderRadius: '12px',
                                        marginTop: '2px',
                                        background: '#f1f5f9',
                                        color: '#64748b'
                                      }}>
                                        Upcoming
                                      </span>
                                    )}
                                    {stepTime && (
                                      <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '4px' }}>
                                        {stepTime}
                                      </div>
                                    )}
                                    {/* Delivery details on the out-for-delivery step */}
                                    {isActive && step.key === 'out_for_delivery' && order.delivery_employee && (
                                      <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '4px' }}>
                                        Delivery by: <strong style={{ color: navy }}>{order.delivery_employee}</strong>
                                        {order.vehicle_number && ` · ${order.vehicle_number}`}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                          </>
                        );
                      })()}

                      {/* ── Order Items ── */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {order.items?.map((item, idx) => {
                          const itemName = safeStr(item.product_name || item.name);
                          const itemUnit = safeStr(item.selectedUnit || item.unit);
                          return (
                            <div key={idx} style={{
                              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                              padding: '0.75rem 1rem', background: 'white', borderRadius: '8px',
                              border: '1px solid #E6DFD5', fontSize: '0.9rem'
                            }}>
                              <span style={{ fontWeight: 600, color: navy }}>{itemName}</span>
                              <span style={{ color: '#64748b' }}>
                                Qty: <span style={{ fontWeight: 700, color: navy }}>{item.quantity}</span>
                                {itemUnit ? ` ${itemUnit}` : ''}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Reference */}
                      {order.notes && (
                        <div style={{
                          marginTop: '0.75rem',
                          fontSize: '0.78rem',
                          color: '#94a3b8'
                        }}>
                          Ref: <span style={{ color: '#64748b', fontWeight: 600 }}>{safeStr(order.notes).split('\n')[0].slice(0, 60)}{safeStr(order.notes).length > 60 ? '…' : ''}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Pagination */}
            {hasMore && (
              <div style={{
                textAlign: 'center',
                marginTop: '2rem'
              }}>
                <button
                  onClick={() => setPage(p => p + 1)}
                  style={{
                    background: orange,
                    color: 'white',
                    border: 'none',
                    borderRadius: '10px',
                    padding: '0.75rem 2rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontSize: '0.9rem'
                  }}
                >
                  Load More Orders
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes slideUp {
          from { transform: translateY(20px); opacity: 0; }
          to   { transform: translateY(0);   opacity: 1; }
        }
      `}</style>

      {/* ── On-Hold Toast ── */}
      {holdToast && (
        <div style={{
          position: 'fixed',
          bottom: '1.5rem',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 9999,
          animation: 'slideUp 0.3s ease',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          background: '#1e1b4b',
          color: 'white',
          borderRadius: '12px',
          padding: '0.85rem 1.25rem',
          boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
          maxWidth: 'calc(100vw - 2rem)',
          whiteSpace: 'nowrap'
        }}>
          <ClipboardList size={18} color="#a78bfa" style={{ flexShrink: 0 }} />
          <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>
            {holdToast.count === 1
              ? 'You have an order on hold — place it now?'
              : `You have ${holdToast.count} orders on hold — place them now?`}
          </span>
          <button
            onClick={() => {
              setStatusFilter('on_hold');
              setPage(1);
              setHoldToast(null);
            }}
            style={{
              background: '#7c3aed',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              padding: '0.35rem 0.75rem',
              fontSize: '0.8rem',
              fontWeight: 700,
              cursor: 'pointer',
              flexShrink: 0
            }}
          >
            View
          </button>
          <button
            onClick={() => setHoldToast(null)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#a78bfa',
              cursor: 'pointer',
              padding: '0 0.25rem',
              fontSize: '1.1rem',
              lineHeight: 1,
              flexShrink: 0
            }}
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
