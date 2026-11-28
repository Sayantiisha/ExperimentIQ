
// import {
//   LayoutDashboard,
//   FlaskConical,
//   Calculator,
//   ChartNoAxesCombined,
//   BrainCircuit,
//   GitBranch,
//   TrendingUp,
//   Database,
//   Settings,
//   Activity,
// } from "lucide-react";

// import { NavLink } from "react-router-dom";

// const navigation = [
//   {
//     title: "OVERVIEW",
//     items: [
//       { name: "Dashboard", path: "/", icon: LayoutDashboard },
//     ],
//   },
//   {
//     title: "EXPERIMENTS",
//     items: [
//       { name: "Experiment Designer", path: "/experiments", icon: FlaskConical },
//       { name: "Sample Size", path: "/sample-size", icon: Calculator },
//       { name: "A/B Testing", path: "/ab-testing", icon: ChartNoAxesCombined },
//       { name: "Bayesian Analysis", path: "/bayesian", icon: BrainCircuit },
//     ],
//   },
//   {
//     title: "CAUSAL INFERENCE",
//     items: [
//       { name: "Propensity Matching", path: "/psm", icon: GitBranch },
//       { name: "Difference-in-Differences", path: "/did", icon: TrendingUp },
//       { name: "Synthetic Control", path: "/synthetic-control", icon: Activity },
//     ],
//   },
//   {
//     title: "DATA",
//     items: [
//       { name: "Dataset Upload", path: "/upload", icon: Database },
//       { name: "Settings", path: "/settings", icon: Settings },
//     ],
//   },
//   {
//   title: "Multiple Testing",
//   path: "/multiple-testing",
// },
// {
//   title: "Sequential Testing",
//   path: "/sequential-testing",
// },
// ];

// export default function Sidebar() {
//   return (
//     <aside className="sidebar">
//       <div className="brand">
//         <div className="brand-icon">
//           <Activity size={23} />
//         </div>
//         <div>
//           <h2>ExperimentIQ</h2>
//           <span>CAUSAL ANALYTICS</span>
//         </div>
//       </div>

//       <nav className="sidebar-nav">
//         {navigation.map((section) => (
//           <div className="nav-section" key={section.title}>
//             <p className="nav-heading">{section.title}</p>

//             {section.items.map((item) => {
//               const Icon = item.icon;

//               return (
//                 <NavLink
//                   key={item.path}
//                   to={item.path}
//                   end={item.path === "/"}
//                   className={({ isActive }) =>
//                     `nav-link ${isActive ? "active" : ""}`
//                   }
//                 >
//                   <Icon size={18} />
//                   <span>{item.name}</span>
//                 </NavLink>
//               );
//             })}
//           </div>
//         ))}
//       </nav>

//       <div className="sidebar-footer">
//         <span className="status-dot" />
//         <span>Analytics Engine Ready</span>
//       </div>
//     </aside>
//   );
// }




import {
  LayoutDashboard,
  FlaskConical,
  Calculator,
  ChartNoAxesCombined,
  BrainCircuit,
  GitBranch,
  TrendingUp,
  Database,
  Settings,
  Activity,
  ListChecks,
  Timer,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const navigation = [
  {
    title: "OVERVIEW",
    items: [
      {
        name: "Dashboard",
        path: "/",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: "EXPERIMENTS",
    items: [
      {
        name: "Experiment Designer",
        path: "/experiments",
        icon: FlaskConical,
      },
      {
        name: "Sample Size",
        path: "/sample-size",
        icon: Calculator,
      },
      {
        name: "A/B Testing",
        path: "/ab-testing",
        icon: ChartNoAxesCombined,
      },
      {
        name: "Bayesian Analysis",
        path: "/bayesian",
        icon: BrainCircuit,
      },
      {
        name: "Multiple Testing",
        path: "/multiple-testing",
        icon: ListChecks,
      },
      {
        name: "Sequential Testing",
        path: "/sequential-testing",
        icon: Timer,
      },
    ],
  },
  {
    title: "CAUSAL INFERENCE",
    items: [
      {
        name: "Propensity Matching",
        path: "/psm",
        icon: GitBranch,
      },
      {
        name: "Difference-in-Differences",
        path: "/did",
        icon: TrendingUp,
      },
      {
        name: "Synthetic Control",
        path: "/synthetic-control",
        icon: Activity,
      },
    ],
  },
  {
    title: "DATA",
    items: [
      {
        name: "Dataset Upload",
        path: "/upload",
        icon: Database,
      },
      {
        name: "Settings",
        path: "/settings",
        icon: Settings,
      },
    ],
  },

  {
  name: "Multiple Testing",
  path: "/multiple-testing",
  icon: ListChecks,
  },
  {
  name: "Sequential Testing",
  path: "/sequential-testing",
  icon: Timer,
  },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">

      {/* Brand */}
      <div className="brand">
        <div className="brand-icon">
          <Activity size={23} />
        </div>

        <div>
          <h2>ExperimentIQ</h2>
          <span>CAUSAL ANALYTICS</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {navigation.map((section) => (
          <div className="nav-section" key={section.title}>

            <p className="nav-heading">
              {section.title}
            </p>

            {(section.items || []).map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "active" : ""}`
                  }
                >
                  {Icon && <Icon size={18} />}

                  <span>{item.name}</span>
                </NavLink>
              );
            })}

          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        <span className="status-dot" />
        <span>Analytics Engine Ready</span>
      </div>

    </aside>
  );
}
