var map = L.map('map', {
    scrollWheelZoom: false,
    doubleClickZoom: false,
    boxZoom: false,
    keyboard: false,
    dragging: true,
    touchZoom: false,
    zoomControl: true,
    minZoom: 8,
    maxZoom: 12
}).setView([34.05, -118.24], 9.5);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution:'Map data © OpenStreetMap'
}).addTo(map);

// Function to close popup when arrow is clicked
function closePopup() {
    map.closePopup();
}

// Define all markers with their coordinates and popup content
var markers = [
    {
        name: 'hollywood',
        coords: [34.1341, -118.3215],
        popup: `
<div class="popup">
<img src="https://upload.wikimedia.org/wikipedia/commons/5/5a/Hollywood_Sign.jpg">
<h3>Hollywood Sign</h3>
<p>Puissance culturelle de l'industrie cinématographique américaine.</p>
<a class="arrow" href="hollywood.html" onclick="closePopup()">➜</a>
</div>
`
    },
    {
        name: 'walk',
        coords: [34.1016, -118.3267],
        popup: `
<div class="popup">
<img src="walk1.jpg">
<h3>Hollywood Walk of Fame</h3>
<p>Le Hollywood Walk of Fame est une attraction touristique populaire à Los Angeles.</p>
<a class="arrow" href="walk.html" onclick="closePopup()">➜</a>
</div>
`
    },
    {
        name: 'downtown',
        coords: [34.040625713481205, -118.24596912222098],
        popup: `
<div class="popup">
<img src="downtown.jpg">
<h3>Downtown Los Angeles</h3>
<p>Le centre économique et financier</p>
<a class="arrow" href="downtown.html" onclick="closePopup()">➜</a>
</div>
`
    },
    {
        name: 'beverly',
        coords: [34.07489059096733, -118.39831604820783],
        popup: `
<div class="popup">
<img src="hills.jpg">
<h3>Beverly Hills</h3>
<p>Beverly Hills</p>
<a class="arrow" href="beverly.html" onclick="closePopup()">➜</a>
</div>
`
    },
    {
        name: 'ucla',
        coords: [34.070488683164555, -118.44371947681633],
        popup: `
<div class="popup">
<img src="UCLA.jpg">
<h3>UCLA</h3>
<p>l'Université de Californie à Los Angeles</p>
<a class="arrow" href="ucla.html" onclick="closePopup()">➜</a>
</div>
`
    },
    {
        name: 'port',
        coords: [33.73953905843472, -118.2658061216639],
        popup: `
<div class="popup">
<img src="port.jpg">
<h3>Port de Los Angeles</h3>
<p>Une grande porte economique</p>
<a class="arrow" href="port.html" onclick="closePopup()">➜</a>
</div>
`
    }
];

// Function to calculate distance between two points using Haversine formula
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;
    return distance;
}

// Function to format travel time display
function formatTravelTime(minutes) {
    if (minutes < 60) {
        return minutes + 'min';
    } else {
        var hours = Math.floor(minutes / 60);
        var remainingMinutes = minutes % 60;
        return hours + 'h' + (remainingMinutes > 0 ? remainingMinutes + 'min' : '');
    }
}

// Function to estimate travel time (assuming average speed of 50 km/h in city)
function estimateTravelTime(distanceKm) {
    if (typeof distanceKm !== 'number' || isNaN(distanceKm)) {
        return 0;
    }
    const speedKmh = 50; // Average speed in km/h
    const timeHours = distanceKm / speedKmh;
    const timeMinutes = Math.max(1, Math.round(timeHours * 60)); // Minimum 1 minute
    return timeMinutes;
}

// Calculate distances and travel times between consecutive points
var routeInfo = [];
for (var i = 0; i < markers.length - 1; i++) {
    var point1 = markers[i];
    var point2 = markers[i + 1];
    var distance = calculateDistance(
        point1.coords[0], point1.coords[1],
        point2.coords[0], point2.coords[1]
    );
    var travelTime = estimateTravelTime(distance);

    routeInfo.push({
        from: point1.name,
        to: point2.name,
        distance: Math.round(distance * 10) / 10, // Round to 1 decimal
        travelTime: travelTime,
        midpoint: [
            (point1.coords[0] + point2.coords[0]) / 2,
            (point1.coords[1] + point2.coords[1]) / 2
        ]
    });
}

// Create markers and add event handlers
var markerObjects = {};
markers.forEach(function(markerData) {
    var marker = L.marker(markerData.coords).addTo(map);
    marker.bindPopup(markerData.popup);

    marker.on('mouseover', function() {
        this.openPopup();
    });

    marker.on('mouseout', function() {
        if (!this._popupClicked) {
            this.closePopup();
        }
    });

    marker.on('click', function() {
        this._popupClicked = true;
        this.openPopup();
    });

    markerObjects[markerData.name] = marker;
});

// Create route connecting all points
var routePoints = markers.map(function(marker) {
    return marker.coords;
});

var route = L.polyline(routePoints, {
    color: '#00ffff',
    weight: 6,
    opacity: 1.0,
    dashArray: '10, 10',
    dashOffset: '0'
}).addTo(map);

// Add glow effect to route
var routeGlow = L.polyline(routePoints, {
    color: '#00ffff',
    weight: 12,
    opacity: 0.3,
    dashArray: '10, 10',
    dashOffset: '0'
}).addTo(map);

// Add distance and travel time labels on the route
routeInfo.forEach(function(info) {
    var label = L.divIcon({
        html: `<div style="
            background: rgba(0, 0, 0, 0.8);
            color: #00ffff;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 11px;
            font-family: 'Orbitron', monospace;
            border: 1px solid #00ffff;
            text-shadow: 0 0 5px #00ffff;
            white-space: nowrap;
        ">
            ${info.distance}km • ${info.travelTime}min
        </div>`,
        className: 'route-label',
        iconSize: [80, 20],
        iconAnchor: [40, 10]
    });

    L.marker(info.midpoint, {icon: label}).addTo(map);
});

// Animate the route
function animateRoute() {
    var currentOffset = parseInt(route.options.dashOffset) || 0;
    var newOffset = (currentOffset - 2) + 'px';

    route.setStyle({ dashOffset: newOffset });
    routeGlow.setStyle({ dashOffset: newOffset });

    requestAnimationFrame(animateRoute);
}

animateRoute();

// Close popups when clicking on the map
map.on('click', function() {
    map.eachLayer(function(layer) {
        if (layer instanceof L.Marker) {
            layer.closePopup();
            layer._popupClicked = false;
        }
    });
});