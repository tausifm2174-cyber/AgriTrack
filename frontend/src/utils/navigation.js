/**
 * Centralized navigation helpers for precise record-to-record navigation
 * across AgriTrack business domains.
 */

export function navigateToFarm(navigate, farmId) {
  if (farmId) {
    navigate(`/farms?id=${encodeURIComponent(farmId)}`);
  } else {
    navigate('/farms');
  }
}

export function navigateToField(navigate, fieldId, farmId) {
  if (fieldId) {
    navigate(`/fields?id=${encodeURIComponent(fieldId)}`);
  } else if (farmId) {
    navigate(`/fields?farmId=${encodeURIComponent(farmId)}`);
  } else {
    navigate('/fields');
  }
}

export function navigateToCrop(navigate, cropId, fieldId) {
  if (cropId) {
    navigate(`/crops?id=${encodeURIComponent(cropId)}`);
  } else if (fieldId) {
    navigate(`/crops?fieldId=${encodeURIComponent(fieldId)}`);
  } else {
    navigate('/crops');
  }
}

export function navigateToHarvest(navigate, harvestId) {
  if (harvestId) {
    navigate(`/harvests?id=${encodeURIComponent(harvestId)}`);
  } else {
    navigate('/harvests');
  }
}

export function navigateToSale(navigate, saleId) {
  if (saleId) {
    navigate(`/sales?id=${encodeURIComponent(saleId)}`);
  } else {
    navigate('/sales');
  }
}

export function navigateToExpense(navigate, expenseId) {
  if (expenseId) {
    navigate(`/expenses?id=${encodeURIComponent(expenseId)}`);
  } else {
    navigate('/expenses');
  }
}

export function navigateToActivity(navigate, activityId, fieldId) {
  if (activityId) {
    navigate(`/activities?id=${encodeURIComponent(activityId)}`);
  } else if (fieldId) {
    navigate(`/activities?fieldId=${encodeURIComponent(fieldId)}`);
  } else {
    navigate('/activities');
  }
}

export function navigateToIrrigation(navigate, irrigationId, fieldId) {
  if (irrigationId) {
    navigate(`/irrigation?id=${encodeURIComponent(irrigationId)}`);
  } else if (fieldId) {
    navigate(`/irrigation?fieldId=${encodeURIComponent(fieldId)}`);
  } else {
    navigate('/irrigation');
  }
}

export function navigateToSoil(navigate, soilId, fieldId) {
  if (soilId) {
    navigate(`/soil?id=${encodeURIComponent(soilId)}`);
  } else if (fieldId) {
    navigate(`/soil?fieldId=${encodeURIComponent(fieldId)}`);
  } else {
    navigate('/soil');
  }
}
