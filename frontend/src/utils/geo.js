export const toPoint = (lat, lng) => {
    if (lat == null || lng == null) return null;
    const point = { lat: Number(lat), lng: Number(lng) };
    return Number.isFinite(point.lat) && Number.isFinite(point.lng) ? point:
 null;
}
