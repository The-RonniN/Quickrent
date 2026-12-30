export function mapProfile(row, fallbackUser = null) {
  if (!row && !fallbackUser) return null;
  return {
    id: row?.id || fallbackUser?.id,
    name:
      row?.full_name ||
      fallbackUser?.user_metadata?.full_name ||
      fallbackUser?.email?.split("@")[0] ||
      "QuickRent User",
    email: row?.email || fallbackUser?.email || "",
    phone: row?.phone || fallbackUser?.user_metadata?.phone || "",
    city: row?.city || fallbackUser?.user_metadata?.city || "",
    role: row?.role || fallbackUser?.user_metadata?.role || "renter",
    avatarUrl: row?.avatar_url || null,
    joinedDate: row?.created_at
      ? new Date(row.created_at).toLocaleDateString("en-IN")
      : new Date().toLocaleDateString("en-IN"),
  };
}

export function mapItem(row) {
  const sortedImages = Array.isArray(row.item_images)
    ? [...row.item_images].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    : [];
  const imageUrls = sortedImages.map((img) => img.public_url).filter(Boolean);

  return {
    id: row.id,
    ownerId: row.owner_id,
    ownerName: row.owner_name || "QuickRent Member",
    title: row.title,
    category: row.category,
    description: row.description,
    price: Number(row.price_per_day),
    deposit: Number(row.deposit || 0),
    city: row.city,
    condition: row.condition,
    isAvailable: Boolean(row.is_available),
    availableFrom: row.available_from || null,
    rentedTill: row.rented_till || null,
    rentCount: Number(row.rent_count || 0),
    images: imageUrls,
    image: imageUrls[0] || null,
    imageRecords: sortedImages,
    createdAt: row.created_at,
  };
}

export function mapRental(row) {
  return {
    id: row.id,
    itemId: row.item_id,
    renterId: row.renter_id,
    ownerId: row.owner_id,
    receiptId: row.receipt_id,
    invoiceNumber: row.invoice_number,
    startDate: row.start_date,
    endDate: row.end_date,
    days: Number(row.days || 1),
    itemTitle: row.item_title,
    itemCategory: row.item_category,
    itemCondition: row.item_condition,
    itemCity: row.item_city,
    itemPrice: Number(row.daily_rate),
    totalPrice: Number(row.rent_total),
    deliveryFee: Number(row.delivery_fee || 0),
    platformFee: Number(row.platform_fee || 0),
    deposit: Number(row.deposit || 0),
    grandTotal: Number(row.grand_total),
    deliveryMethod: row.delivery_method,
    deliverySlot: row.delivery_slot || null,
    deliveryAddress: row.delivery_address || null,
    renterName: row.renter_name,
    renterEmail: row.renter_email,
    renterPhone: row.renter_phone,
    ownerName: row.owner_name,
    notes: row.notes || "",
    status: row.status,
    paymentStatus: row.payment_status,
    paymentMethod: row.payment_method,
    paymentId: row.razorpay_payment_id || "-",
    orderId: row.razorpay_order_id || "-",
    returnedAt: row.returned_at || null,
    depositStatus: row.deposit_status || "held",
    returnNotes: row.return_notes || "",
    cancellationReason: row.cancellation_reason || "",
    refundAmount: Number(row.refund_amount || 0),
    createdAt: row.created_at,
  };
}
