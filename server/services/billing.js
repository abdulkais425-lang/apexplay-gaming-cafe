/**
 * ApexPlay Gaming Café Billing Engine
 * Accurate, server-authoritative timer & financial calculations
 */

export function calculateSessionDuration(session, now = new Date()) {
  const startTime = new Date(session.start_time).getTime();
  const currentTime = session.end_time ? new Date(session.end_time).getTime() : now.getTime();
  
  let totalElapsedMs = Math.max(0, currentTime - startTime);
  let pausedElapsedMs = (session.total_paused_seconds || 0) * 1000;

  // If currently paused, add current pause interval
  if (session.is_paused && session.last_pause_time) {
    const pauseStart = new Date(session.last_pause_time).getTime();
    pausedElapsedMs += Math.max(0, currentTime - pauseStart);
  }

  const totalElapsedSeconds = Math.floor(totalElapsedMs / 1000);
  const pausedSeconds = Math.floor(pausedElapsedMs / 1000);
  const playingSeconds = Math.max(0, totalElapsedSeconds - pausedSeconds);

  return {
    totalElapsedSeconds,
    pausedSeconds,
    playingSeconds
  };
}

export function calculateGamingCharges({
  session,
  rateCard = null,
  pauseBillable = false,
  minSessionMinutes = 15,
  roundingIntervalMinutes = 1,
  playerMultiplier = 0,
  now = new Date()
}) {
  const { totalElapsedSeconds, pausedSeconds, playingSeconds } = calculateSessionDuration(session, now);

  // Determine billable seconds
  const billableSeconds = pauseBillable ? totalElapsedSeconds : playingSeconds;
  let billableMinutes = billableSeconds / 60;

  // Apply minimum session duration
  if (billableMinutes < minSessionMinutes && billableMinutes > 0) {
    billableMinutes = minSessionMinutes;
  }

  // Apply rounding rules (e.g. round up to nearest roundingIntervalMinutes)
  if (roundingIntervalMinutes > 1) {
    billableMinutes = Math.ceil(billableMinutes / roundingIntervalMinutes) * roundingIntervalMinutes;
  }

  let gamingCharge = 0;
  const hourlyRate = session.hourly_rate || (rateCard ? rateCard.price : 120);

  if (rateCard && rateCard.pricing_method === 'package' && rateCard.duration_minutes) {
    const packageMinutes = rateCard.duration_minutes;
    const basePackagePrice = rateCard.price;

    if (billableMinutes <= packageMinutes) {
      gamingCharge = basePackagePrice;
    } else {
      // Overtime proportional to hourly rate
      const overtimeMinutes = billableMinutes - packageMinutes;
      const overtimeCharge = (overtimeMinutes / 60) * hourlyRate;
      gamingCharge = basePackagePrice + overtimeCharge;
    }
  } else if (rateCard && rateCard.pricing_method === 'fixed') {
    gamingCharge = rateCard.price;
  } else {
    // Proportional per-minute based on hourly rate
    // E.g. PS5 @ ₹120/hr for 1.5 hours (90 mins): (90 / 60) * 120 = 180
    gamingCharge = (billableMinutes / 60) * hourlyRate;
  }

  // Multi-player multiplier (e.g. for co-op games if configured)
  const playerCount = session.player_count || 1;
  if (playerCount > 1 && playerMultiplier > 0) {
    const extraPlayers = playerCount - 1;
    gamingCharge += (gamingCharge * (extraPlayers * playerMultiplier));
  }

  return {
    totalElapsedSeconds,
    pausedSeconds,
    playingSeconds,
    billableSeconds: Math.round(billableMinutes * 60),
    billableMinutes: Math.round(billableMinutes * 10) / 10,
    gamingCharge: Math.round(gamingCharge * 100) / 100
  };
}

export function calculateInvoiceTotals({
  gamingAmount = 0,
  accessoriesAmount = 0,
  fnbAmount = 0,
  manualCharge = 0,
  discountType = 'fixed',
  discountValue = 0,
  taxRate = 0, // No GST or tax calculations per requirements
  taxInclusive = false
}) {
  const grossBeforeDiscount = gamingAmount + accessoriesAmount + fnbAmount + manualCharge;

  let discountAmount = 0;
  if (discountType === 'percent') {
    discountAmount = (grossBeforeDiscount * (discountValue / 100));
  } else {
    discountAmount = Math.min(grossBeforeDiscount, discountValue || 0);
  }
  discountAmount = Math.round(discountAmount * 100) / 100;

  const subtotal = Math.max(0, grossBeforeDiscount - discountAmount);

  let cgstAmount = 0;
  let sgstAmount = 0;
  let igstAmount = 0;
  let totalAmount = subtotal;

  if (taxRate > 0) {
    if (taxInclusive) {
      // Subtotal already includes tax: Base = Subtotal / (1 + rate/100)
      const baseAmount = subtotal / (1 + taxRate / 100);
      const totalTax = subtotal - baseAmount;
      cgstAmount = Math.round((totalTax / 2) * 100) / 100;
      sgstAmount = Math.round((totalTax / 2) * 100) / 100;
      totalAmount = Math.round(subtotal * 100) / 100;
    } else {
      // Tax exclusive: Tax added on top of subtotal
      const totalTax = (subtotal * (taxRate / 100));
      cgstAmount = Math.round((totalTax / 2) * 100) / 100;
      sgstAmount = Math.round((totalTax / 2) * 100) / 100;
      totalAmount = Math.round((subtotal + totalTax) * 100) / 100;
    }
  }

  return {
    grossBeforeDiscount: Math.round(grossBeforeDiscount * 100) / 100,
    discountAmount,
    subtotal: Math.round(subtotal * 100) / 100,
    taxRate,
    cgstAmount,
    sgstAmount,
    igstAmount,
    totalTax: Math.round((cgstAmount + sgstAmount + igstAmount) * 100) / 100,
    totalAmount
  };
}
