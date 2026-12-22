//import { Route, Routes } from "react-router-dom";
//import Users from './users';
//import Projects from './Projects';
import "./Dashboard.css";
import { useState, useEffect } from "react";


//      <>
//      <Routes> 
// {/* Dashboard Page */}
//       <Route path="/users" element={<Users />} />
//  {/* Dashboard Page */}
//       <Route path="/Projects" element={<Projects />} />
//  {/* Dashboard Page */}
//       <Route path="/dashboard" element={<Dashboard />} />
//  {/* Dashboard Page */}
//       <Route path="/dashboard" element={<Dashboard />} />
//       </Routes>
//       <main style={{ padding: "40px" }}>
//         <h1>Dashboard</h1>
//         <p>Welcome to DevFlow.</p>
//       </main>
  
//     </>



const jewelryImages = [
  {
    id: 1,
    title: "Diamond Necklace",
    category: "Necklaces",
    price: "₹2,85,000",
    image:
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 2,
    title: "Gold Earrings",
    category: "Earrings",
    price: "₹85,000",
    image:
      "https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 3,
    title: "Diamond Ring",
    category: "Rings",
    price: "₹1,72,000",
    image:
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 4,
    title: "Luxury Bracelet",
    category: "Bracelets",
    price: "₹1,25,000",
    image:
      "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=800&q=80",
  },
];

const Dashboard = () => {

   const [user, setUser] = useState<{ name?: string; email?: string } | null>(null);

  useEffect(() => {
    // Check both localStorage and sessionStorage
    const savedUser = localStorage.getItem("user") || sessionStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);
  return (
    <div className="dashboard">

      {/* ================= HERO ================= */}

      <section className="hero-section">

        <div className="hero-content">

          <span className="hero-label">
            ✦ PREMIUM JEWELLERY COLLECTION
          </span>

          <h1>
            Timeless
            <br />
            <span>Elegance</span>
          </h1>

          <p>
            Discover beautifully crafted jewellery designed
            to celebrate your most precious moments.
          </p>
         

          <button className="gold-btn">
            Explore Collection
            <span>→</span>
          </button>

        </div>
        <div className="hero-content">
<h1>
          {user?.name || "user"}
         
            <br />
            <span> {user?.email || "user"}</span>
          </h1>

        </div>
            
        <div className="hero-decoration">
          ◇
        </div>

      </section>


      {/* ================= STATISTICS ================= */}

      <section className="stats-section">

        <div className="stat-box">

          <div className="stat-icon">
            ₹
          </div>

          <div>
            <span>Total Sales</span>
            <h2>₹24.85L</h2>
            <small>↑ 12.5% this month</small>
          </div>

        </div>


        <div className="stat-box">

          <div className="stat-icon">
            ♢
          </div>

          <div>
            <span>Jewellery Sold</span>
            <h2>1,284</h2>
            <small>↑ 8.4% this month</small>
          </div>

        </div>


        <div className="stat-box">

          <div className="stat-icon">
            ♙
          </div>

          <div>
            <span>Customers</span>
            <h2>842</h2>
            <small>↑ 6.8% this month</small>
          </div>

        </div>


        <div className="stat-box">

          <div className="stat-icon">
            ◇
          </div>

          <div>
            <span>New Orders</span>
            <h2>48</h2>
            <small>12 pending</small>
          </div>

        </div>

      </section>


      {/* ================= COLLECTION ================= */}

      <section className="section">

        <div className="section-header">

          <div>
            <span className="section-label">
              OUR COLLECTION
            </span>

            <h2>
              Featured Jewellery
            </h2>

            <p>
              Explore our finest handcrafted pieces
            </p>
          </div>

          <button className="view-btn">
            View All →
          </button>

        </div>


        <div className="jewelry-grid">

          {jewelryImages.map((item) => (

            <div className="jewelry-card" key={item.id}>

              <div className="jewelry-image">

                <img
                  src={item.image}
                  alt={item.title}
                />

                <button className="heart-btn">
                  ♡
                </button>

                <span className="collection-badge">
                  Premium
                </span>

              </div>

              <div className="jewelry-info">

                <span>
                  {item.category}
                </span>

                <h3>
                  {item.title}
                </h3>

                <div className="jewelry-bottom">

                  <strong>
                    {item.price}
                  </strong>

                  <button>
                    View →
                  </button>

                </div>

              </div>

            </div>

          ))}

        </div>

      </section>


      {/* ================= SALES + PROMO ================= */}

      <section className="content-grid">

        {/* SALES */}

        <div className="dashboard-card sales-card">

          <div className="card-heading">

            <div>
              <span className="section-label">
                PERFORMANCE
              </span>

              <h2>
                Sales Overview
              </h2>
            </div>

            <select>
              <option>Last 7 Months</option>
              <option>Last 30 Days</option>
              <option>This Year</option>
            </select>

          </div>


          <div className="sales-number">
            ₹24,85,600

            <span>
              ↑ 12.5%
            </span>
          </div>


          <div className="fake-chart">

            <div className="chart-lines">
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
            </div>

            <svg
              viewBox="0 0 700 250"
              preserveAspectRatio="none"
            >

              <defs>

                <linearGradient
                  id="goldLine"
                  x1="0"
                  x2="1"
                >

                  <stop
                    offset="0%"
                    stopColor="#a77a36"
                  />

                  <stop
                    offset="100%"
                    stopColor="#e4c278"
                  />

                </linearGradient>

              </defs>

              <path
                d="
                  M0 210
                  C50 190 70 155 115 170
                  C160 185 175 130 220 145
                  C265 160 290 100 330 115
                  C375 130 390 75 440 95
                  C480 115 510 60 550 75
                  C590 90 625 45 700 25
                "
                fill="none"
                stroke="url(#goldLine)"
                strokeWidth="5"
                strokeLinecap="round"
              />

            </svg>

            <div className="chart-labels">
              <span>Jan</span>
              <span>Feb</span>
              <span>Mar</span>
              <span>Apr</span>
              <span>May</span>
              <span>Jun</span>
              <span>Jul</span>
            </div>

          </div>

        </div>


        {/* PROMOTIONAL CARD */}

        <div className="promotion-card">

          <div className="promotion-content">

            <span>
              NEW ARRIVAL
            </span>

            <h2>
              The Royal
              <br />
              Collection
            </h2>

            <p>
              A beautiful collection inspired
              by timeless royal elegance.
            </p>

            <button className="gold-btn">
              Discover Now →
            </button>

          </div>

        </div>

      </section>


      {/* ================= RECENT ORDERS ================= */}

      <section className="dashboard-card orders-section">

        <div className="card-heading">

          <div>
            <span className="section-label">
              SALES
            </span>

            <h2>
              Recent Orders
            </h2>
          </div>

          <button className="view-btn">
            View All →
          </button>

        </div>


        <div className="orders-table">

          <div className="table-head">

            <span>ORDER</span>
            <span>CUSTOMER</span>
            <span>PRODUCT</span>
            <span>AMOUNT</span>
            <span>STATUS</span>

          </div>


          <div className="order-row">

            <span className="order-id">
              #NJ1048
            </span>

            <span>
              Priya Sharma
            </span>

            <span>
              Diamond Necklace
            </span>

            <strong>
              ₹2,85,000
            </strong>

            <span className="status completed">
              Completed
            </span>

          </div>


          <div className="order-row">

            <span className="order-id">
              #NJ1047
            </span>

            <span>
              Rohan Mehta
            </span>

            <span>
              Gold Bracelet
            </span>

            <strong>
              ₹1,45,500
            </strong>

            <span className="status pending">
              Pending
            </span>

          </div>


          <div className="order-row">

            <span className="order-id">
              #NJ1046
            </span>

            <span>
              Ananya Patel
            </span>

            <span>
              Emerald Earrings
            </span>

            <strong>
              ₹98,000
            </strong>

            <span className="status completed">
              Completed
            </span>

          </div>

        </div>

      </section>

    </div>
  );
};

export default Dashboard;