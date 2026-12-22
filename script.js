const vehicles = [
  { id: "C101", type: "Car",  model: "Toyota Etios",  rate: 1500 },
  { id: "C102", type: "Car",  model: "Hyundai i20",   rate: 1800 },
  { id: "B101", type: "Bike", model: "Royal Enfield", rate: 800 },
  { id: "B102", type: "Bike", model: "Honda Activa",  rate: 500 },
  { id: "V101", type: "Van",  model: "Maruti Omni",   rate: 2000 }
];

let data = { customers: [], rentals: [] };
try { data = JSON.parse(localStorage.getItem("rentalData")) || data; } catch (e) {}

function save() {
  try { localStorage.setItem("rentalData", JSON.stringify(data)); } catch (e) {}
}

// Same rules as Car, Bike and Van in the Java version
function calculateRent(vehicle, days) {
  const base = vehicle.rate * days;
  if (vehicle.type === "Car" && days >= 5) return base * 0.95;
  if (vehicle.type === "Bike" && days >= 7) return base * 0.90;
  if (vehicle.type === "Van") return base + 200 * days;
  return base;
}

const $ = id => document.getElementById(id);
const isRented = id => data.rentals.some(r => r.vehicleId === id && !r.returned);

function row(container, text) {
  const div = document.createElement("div");
  div.className = "row";
  div.textContent = text;
  container.appendChild(div);
  return div;
}

function render() {
  $("vehicles").innerHTML = "";
  $("rentVehicle").innerHTML = '<option value="">Select vehicle</option>';
  vehicles.forEach(v => {
    const rented = isRented(v.id);
    row($("vehicles"), `${v.id} · ${v.model} (${v.type}) · Rs.${v.rate}/day · ${rented ? "Rented" : "Available"}`);
    if (!rented) $("rentVehicle").add(new Option(`${v.id} - ${v.model}`, v.id));
  });

  $("rentCustomer").innerHTML = '<option value="">Select customer</option>';
  data.customers.forEach(c => $("rentCustomer").add(new Option(`${c.id} - ${c.name}`, c.id)));

  $("rentals").innerHTML = "";
  if (!data.rentals.length) row($("rentals"), "No rental records yet.");
  data.rentals.forEach(r => {
    const div = row($("rentals"),
      `${r.customerName} · ${r.model} · ${r.days} day(s) · Rs.${r.total.toFixed(2)} · ${r.returned ? "Returned" : "Active"}`);
    if (!r.returned) {
      const button = document.createElement("button");
      button.textContent = "Return vehicle";
      button.onclick = () => {
        r.returned = true;
        finish("Vehicle returned successfully.");
      };
      div.appendChild(button);
    }
  });
}

function finish(text) {
  save();
  render();
  $("message").textContent = text;
  window.scrollTo(0, 0);
}

$("customerForm").onsubmit = e => {
  e.preventDefault();
  const id = Number($("cid").value);
  if (data.customers.some(c => c.id === id)) return finish("That Customer ID already exists.");
  data.customers.push({ id, name: $("cname").value.trim(), phone: $("cphone").value });
  e.target.reset();
  finish("Customer added successfully.");
};

$("rentForm").onsubmit = e => {
  e.preventDefault();
  const customer = data.customers.find(c => c.id === Number($("rentCustomer").value));
  const vehicle = vehicles.find(v => v.id === $("rentVehicle").value);
  const days = Number($("days").value);
  const total = calculateRent(vehicle, days);
  data.rentals.push({ customerName: customer.name, vehicleId: vehicle.id, model: vehicle.model, days, total, returned: false });
  e.target.reset();
  finish(`Vehicle rented. Total: Rs.${total.toFixed(2)}`);
};

render();