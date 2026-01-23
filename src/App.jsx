import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom"
import './App.css'
import "../src/style/style.css"
import "../src/style/demo.css"

import "../src/style/popup.css";
import "../src/style/account.css";
import "../src/style/sales.css";
import Sidebar from './component/sidebar/sidebar'
import Header from './component/header/header'
import Role from "./pages/usermanagement/role"
import Department from "./pages/usermanagement/department"
import Signin from "./component/auth/signin"
import UserList from "./pages/usermanagement/user"
import { Bounce, ToastContainer } from "react-toastify";
import PrivateRouter from "./component/privateRoute/privateRouter"
import GenerateInvoice from "./pages/account/generateInvoice"
import LastMonthList from "./pages/sales/lastMonthList"
import ThisMonthList from "./pages/sales/thisMonthList"
import TodayList from "./pages/sales/todayList"
import FollowUpList from "./pages/sales/followUpList"
import { TiWeatherPartlySunny } from "react-icons/ti"
import LectureLog from "./pages/account/lectureLog"
import TDS from "./pages/account/TDS"
import GST from "./pages/account/GST"
import Vendor from "./pages/account/Vendor"
import Activated from "./pages/Merchant/Activated"
import Merchant from "./pages/Merchant/Merchant"
import IndexUser from "./pages/usermanagement/indexUser"
import View from "./pages/Merchant/merchant/View"
import Action from "./pages/Merchant/merchant/Action"
// import IpSecurity from "./pages/IpSecurity/IPSecurity.jsx"
import Assigned from "./pages/Merchant/Assigned"
import UnAssigned from "./pages/Merchant/Unassigned"
import Pending from "./pages/Merchant/Pending"
import Submitted from "./pages/Merchant/Submitted"
import Rejected from "./pages/Merchant/Rejected"
import MarketingBudget from "./pages/marketing/MarketingBudget"
import AuditLog from "./pages/AuditLog/AuditLog"
import RejectedView from "./pages/Merchant/merchant/RejectedView"
import SubmitAction from "./pages/Merchant/merchant/SubmitAction"
import SendForm from "./pages/Merchant/merchant/SendForm"
import SubscriptionPlans from "./pages/Subscription/SubscriptionPlans"
import SubscriptionTransaction from "./pages/Subscription/SubscriptionTransaction"
import AddSubscriptions from "./pages/Subscription/AddSubscriptions"
import AddSubscriptionsPlans from "./pages/Subscription/AddSubscriptionsPlans"
import { useState } from "react"
import Modules from "./pages/usermanagement/modules"
import IndexSbi from "./pages/SBI/IndexSbi"

import AxisMerchant from "./pages/AxisConnected/AxisMerchant"
import AxisBeneficiary from "./pages/AxisConnected/AxisBeneficiary"
import AxisTransaction from "./pages/AxisConnected/AxisTransaction"
import Wallet from "./pages/AxisConnected/Wallet"
import Executive from "./pages/Executive/Executive"
import TaskCreation from "./pages/TaskCreation/TaskCreation"
import Ticket from "./pages/Ticket/Ticket"
import IndexCallLog from "./pages/CallLog/IndexCallLog"
import LeadList from "./pages/LeadList/LeadList"
import ConvertedLeads from "./pages/LeadList/ConvertedLeads"
import AxisUsers from "./pages/AxisConnected/AxisUsers";
import UTRList from "./pages/account/UTRList";
import MerchantModules from "./pages/AxisConnected/MerchantModules";
import CanaraMerchants from "./pages/CanaraBank/CanaraMerchants";
import CanaraBeneficiary from "./pages/CanaraBank/CanaraBeneficiary";
import CanaraIpWhitelist from "./pages/CanaraBank/CanaraIpWhitelist";
import CanaraTransaction from "./pages/CanaraBank/CanaraTransactions";
import CanaraOverview from "./pages/CanaraBank/CanaraOverview";
import Dashboard from "./pages/Dashboard/Dashboard";
import AcoountMerchantList from "./pages/account/AcoountMerchantList";
import LedgerDetails from "./pages/account/LedgerDetails";
import ComplainceMerchant from "./pages/Complaince/ComplainceMerchant";
import MerchantLists from "./pages/MerchantList/MerchantLists";
// import AuditLog from "./pages/AuditLog/AuditLog"


const Layout = () => {
  const [sidebarToggle, setSidebarToggle] = useState(false);
  return (
    <div className="app__conatiner lg:p-5 gap-5 flex">
      <Sidebar sidebarToggle={sidebarToggle} />
      <div className="mainView__container px-3 md:px-5 lg:px-0 py-10">
       
          <Header sidebarToggle={sidebarToggle}
          setSidebarToggle={setSidebarToggle} />
     
        <div className=" lg:px-0">
          <div className="view__containerr mt-20">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}

function App() {

  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/auth/sign-in" element={<Signin />} />
          {/* <Route path="/demo" element={ <Demo /> } />
          <Route path="/create-pass" element={ <CreatePass /> } />
          <Route path="/create-pass/:param1/:param2" element={ <CreatePass /> } /> */}
          <Route element={<PrivateRouter />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/merchant" element={<Merchant />} />
              <Route path="/sbi-merchant" element={<IndexSbi />} />
              {/* <Route path="/ip-security" element={<IpSecurity />} /> */}
              <Route path="/user/role" element={<Role />} />
              <Route path="/user/department" element={<Department />} />
              <Route path="/user/user-list" element={<UserList />} />
              <Route path="/user/modules" element={<Modules />} />
              <Route path="/usermanagement" element={<IndexUser />} />
              <Route path="/support/executive" element={<Executive />} />
              <Route path="/ticket" element={<Ticket />} />
              <Route path="/executive" element={<Executive />} />
              <Route path="/team-lead" element={<Executive />} />
              <Route path="/manager" element={<Executive />} />
              <Route path="/task-creation" element={<TaskCreation />} />
              <Route path="/lead-list" element={<LeadList />} />
              <Route path="/sales/last-month-lead" element={<LastMonthList />} />
              <Route path="/sales/this-month-lead" element={<ThisMonthList />} />
              <Route path="/sales/today-lead" element={<TodayList />} />
              <Route path="/sales/total-followup" element={<FollowUpList />} />
              {/* <Route path="/account/bonus" element={<Bonus />} /> */}
              <Route path="/account/invoice" element={<GenerateInvoice />} />
              <Route path="/account/leger" element={<LectureLog />} />
              <Route path="/account/ledger/:mid/:year/:month" element={<LedgerDetails />} />
              <Route path="/account/tds" element={<TDS />} />
              <Route path="/account/gst" element={<GST />} />
              <Route path="/accounts/merchant-list" element={<AcoountMerchantList />} />
              <Route path="/account/vendor" element={<Vendor />} />
              <Route path="/complaince/merchant-list" element={<ComplainceMerchant />} />
              <Route path="/call-logs" element={<IndexCallLog />} />
              <Route path="/converted-leads" element={<ConvertedLeads />} />
              <Route path="/marketing/budget" element={<MarketingBudget />} />
              <Route path="/audit-log" element={<AuditLog />} />
              <Route path="/kyc/view/:id/:kycStatus" element={<View />} />
              <Route path="/kyc/action/:id/:kycStatus" element={<Action />} />
              <Route path="/kyc/rejected-View/:id/:kycStatus" element={<RejectedView />} />
              <Route path="/kyc/submit-action/:id/:kycStatus" element={<SubmitAction />} />
              <Route path="/merchant/submitted/form" element={<SendForm />} />
              <Route path="/subscription/subscription-plans" element={<SubscriptionPlans />} />
              <Route path="/subscription/transactions" element={<SubscriptionTransaction />} />
              <Route path="/subscription/add-subscriptions" element={<AddSubscriptions />} />
              <Route path="/subscription/add-subscriptions-plans" element={<AddSubscriptionsPlans />} />
              <Route path="/axis-connected/merchant" element={<AxisMerchant />} />
              <Route path="/axis-connected/users" element={<AxisUsers />} />
              <Route path="/axis-connected/beneficiary" element={<AxisBeneficiary />} />
              <Route path="/axis-connected/transaction" element={<AxisTransaction />} />
              <Route path="/axis-connected/ip-whitelist" element={<Wallet />} />
              <Route path="/axis-connected/merchant-modules" element={<MerchantModules />} />
              <Route path="/canara/merchants" element={<CanaraMerchants />} />
              <Route path="/canara/beneficiary" element={<CanaraBeneficiary />} />
              <Route path="/canara/ip-whitelist" element={<CanaraIpWhitelist />} />
              <Route path="/canara/transactions" element={<CanaraTransaction />} />
              <Route path="/canara/overview" element={<CanaraOverview />} />

               <Route path="/account/utr-update" element={<UTRList />} />
               <Route path="/merchant-list" element={<MerchantLists />} />
               {/* <Route path="/axis-connected/merchant" element={<MerchantList />} /> */}
            </Route>
          </Route>
        </Routes>
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={true}
          closeOnClick={false}
          rtl={false}
          pauseOnHover
          theme="colored"
          transition={Bounce}
        />
      </BrowserRouter>
    </>
  )
}

export default App
