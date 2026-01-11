// Dummy data for charts
const revenueData = {
  labels: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
  datasets: [{
    label: "Revenue",
    data: [50000, 60000, 45000, 70000, 55000, 75000, 80000, 65000, 70000, 60000, 75000, 90000],
    borderColor: "#2563eb",
    backgroundColor: "rgba(37,99,235,0.2)",
    tension:0.3,
    fill:true
  },{
    label:"Profit",
    data:[20000,25000,15000,30000,22000,32000,40000,25000,30000,28000,35000,50000],
    borderColor:"#16a34a",
    backgroundColor:"rgba(22,163,52,0.2)",
    tension:0.3,
    fill:true
  }]
};

const bookingsData = {
  labels:["3 Idiots","Stranger Things","Tare Zameen Par","Phir Hera Pheri","Bhool Bhulaiyaa","Saiyara","Asur","Money Heist","Sector 36","Article 15"],
  datasets:[{
    label:"Bookings",
    data:[50,40,30,35,25,20,30,45,15,22],
    backgroundColor:"rgba(37,99,235,0.6)"
  }]
};

const reportsData = {
  labels:["Movies","Bookings","Concessions","Users"],
  datasets:[{
    label:"Website Data",
    data:[15,120,80,78],
    backgroundColor:["#2563eb","#f97316","#16a34a","#8b5cf6"]
  }]
};

// Revenue Chart
const revenueChartCtx = document.getElementById('revenueChart').getContext('2d');
const revenueChart = new Chart(revenueChartCtx,{
  type:'line',
  data: revenueData,
  options:{ responsive:true, plugins:{ legend:{position:'top'}}}
});

// Bookings Chart
const bookingsChartCtx = document.getElementById('bookingsChart').getContext('2d');
const bookingsChart = new Chart(bookingsChartCtx,{
  type:'bar',
  data:bookingsData,
  options:{ responsive:true, plugins:{ legend:{display:false}}}
});

// Reports Chart
const reportsChartCtx = document.getElementById('reportsChart').getContext('2d');
const reportsChart = new Chart(reportsChartCtx,{
  type:'pie',
  data:reportsData,
  options:{ responsive:true}
});
