import React, { useEffect, useState } from 'react';
import { FiSearch } from "react-icons/fi";
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { sbiListSuccess, sbiRatesSuccess } from './SBISlice';
import ReactPaginate from 'react-paginate';
import { AiOutlineClose } from 'react-icons/ai';
import { toast } from 'react-toastify';
import { IoCloseSharp } from 'react-icons/io5';
import { editRates, fetchSbiMerchant, sbiMerchantBulkFlagUpdate, sbiMerchantLimit, sbiMerchantUpdate } from '../../utilities/axios';
import LoaderWrapper from '../../component/loader/LoaderWrapper';
import { gettelemetry } from '../../utilities/Api.config';
import "../../style/merchant.css"

const SbiMerchant = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchQuery, setSearchQuery] = useState("");
  const token = useSelector((state) => state.login?.login?.token);
  const SbiMerchantList = useSelector((state) => state.sbiList?.sbiMerchantListing || 0);
  const [loader, setLoader] = useState(false);
  console.log(SbiMerchantList.slice(1));

  const [pageCount, setPageCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [limit, setLimit] = useState("10");
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({
    page: 0,
    totalCount: 0,
  });
  const { id } = useParams();
  const [approveOpen, setApproveOpen] = useState(false);

  //    const permissionIdraw = useSelector(
  //       (state) => state.auth.dashboardList?.permission_ids || "[]"
  //     );

  //     const permissionId = typeof permissionIdraw === "string"
  //     ? permissionIdraw.replace(/[\[\]']/g, "").split(",").map(Number)
  //     : [];

  //   const hasPermission = permissionId.includes(46);
  const hasPermission = 46

  useEffect(() => {
    console.log("Permission list status changed:", SbiMerchantList);
  }, [SbiMerchantList, SbiMerchantList]);
  useEffect(() => {
    if (token) fetchMerchantList({ token, page: pagination.page, search });
  }, [token, pagination.page, search]);

  const fetchMerchantList = async ({ token, page, search }) => {
    try {
      setLoader(true);
      const response = await fetchSbiMerchant(
        {
          page,
          search,
          telemetry: await gettelemetry(),
        },
        token,
        navigate,
      );
      if (response && Array.isArray(response)) {
        dispatch(sbiListSuccess(response));
        console.log("response is", response);
        setPagination((prevState) => ({
          ...prevState,
          totalCount: response[0]?.Total_Count || 0,
        }));
      }
    } catch (error) {
      console.error("Error fetching merchant list:", error);
    } finally {
      setLoader(false);
    }
  };

  const handleSearch = (e) => {
    e?.preventDefault();
    const { value } = e?.target;
    if (!value) {
      setSearch("");
    } else {
      setSearch(value);
    }
  };

  const onPressEnter = (e) => {
    const { code } = e;
    if (code === "Enter") onSearch();
  };

  const onSearch = (e) => {
    const onlyNumbersRegex = /^\d+$/;
    e?.preventDefault();
    let data = {};
    if (onlyNumbersRegex.test(search)) {
      data.mid = search;
    }
    else data = undefined;
    console.log(data)
    fetchMerchantList({
      token,
      page: pagination.page,
      search: data,
    });
  }

  const handleClear = () => {
    setSearch("");
    fetchMerchantList({ token, page: pagination.page });
  };


  const initialState = SbiMerchantList?.reduce((acc, item) => {
    if (item?.mid) {
      acc[item.mid] = item?.status === "1" ? 1 : 0;
    }
    return acc;
  }, {});

  const [statusButtons, setStatusButtons] = useState(initialState);

  const ClicksbiStatusUpdate = async (id) => {
    try {
      const newStatus = statusButtons[id] === 1 ? 0 : 1;
      const res = await sbiMerchantUpdate(
        {
          mid: id,
          update: { status: String(newStatus) },
          telemetry: await gettelemetry(),
        },
        token,
        navigate
      );
      console.log("Update response status:", res);
      if (res[1].Msg === "Successfully status Enabled") {
        fetchMerchantList({ token, page: pagination.page, search })
        setStatusButtons((prev) => ({
          ...prev,

          [id]: newStatus,
        }));
        toast.success(res[1].Msg)
      } else if (res[1].Msg === "Successfully status Disabled") {
        fetchMerchantList({ token, page: pagination.page, search })
        setStatusButtons((prev) => ({
          ...prev,

          [id]: newStatus,
        }));
        toast.success(res[1].Msg)
      } else {
        toast.error(res[1].Error)
      }
    } catch (error) {
      console.error("Error during API call:", error);
    }
  };

  const flagState = SbiMerchantList?.reduce((acc, item) => {
    if (item?.mid) {
      acc[item.mid] = item?.api_flag === "1" ? 1 : 0;
    }
    return acc;
  }, {});
  const [flagButtons, setFlagButtons] = useState(flagState);
  const ClicksbiFlagUpdate = async (id) => {
    try {
      const newStatus = flagButtons[id] === 1 ? 0 : 1;

      const res = await sbiMerchantUpdate(
        {
          mid: id,
          update: { api_flag: String(newStatus) },
          telemetry: await gettelemetry(),
        },
        token,
        navigate
      );
      console.log("Update response status:", res);
      if (res[1].Msg === "Successfully api_flag Enabled") {
        fetchMerchantList({ token, page: pagination.page, search })
        setFlagButtons((prev) => ({
          ...prev,
          [id]: newStatus,
        }));
        toast.success("Successfully api_flag Enabled")
      } else if (res[1].Msg === "Successfully api_flag Disabled") {
        fetchMerchantList({ token, page: pagination.page, search })
        setFlagButtons((prev) => ({
          ...prev,
          [id]: newStatus,
        }));
        toast.success("Successfully api_flag Disabled")
      } else {
        toast.error(res[1].Error)
      }
    } catch (error) {
      console.error("Error during API call:", error);
    }
  };

  const bulkState = SbiMerchantList?.reduce((acc, item) => {

    if (item?.mid) {
      acc[item.mid] = item?.bulk === "1" ? 1 : 0;
    }
    return acc;
  }, {});
  const [bulkButtons, setbulkButtons] = useState(bulkState);
  const ClicksbiBulkUpdate = async (id) => {
    try {
      const newStatus = bulkButtons[id] === 1 ? 0 : 1;

      const res = await sbiMerchantUpdate(
        {
          mid: id,
          update: { bulk: String(newStatus) },
          telemetry: await gettelemetry(),
        },
        token,
        navigate
      );
      console.log("Update response status:", res);
      if (res[1].Msg === "Bulk Payout Enabled") {
        fetchMerchantList({ token, page: pagination.page, search })
        setbulkButtons((prev) => ({
          ...prev,
          [id]: newStatus,
        }));
        toast.success("Bulk Payout Enabled")
      } else if (res[1].Msg === "Bulk Payout Disabled") {
        fetchMerchantList({ token, page: pagination.page, search })
        setbulkButtons((prev) => ({
          ...prev,
          [id]: newStatus,
        }));
        toast.success("Bulk Payout Disabled")
      } else {
        toast.error("bulk payout is not whitelisted")
      }
    } catch (error) {
      console.error("Error during API call:", error);
    }
  };

  const refundState = SbiMerchantList?.reduce((acc, item) => {
    if (item?.mid) {
      acc[item.mid] = item?.refund === "1" ? 1 : 0;
    }
    return acc;
  }, {});

  const [refundButtons, setRefundButtons] = useState(refundState);
  const ClicksbiRefundUpdate = async (id) => {
    try {
      const newStatus = refundButtons[id] === 1 ? 0 : 1;

      const res = await sbiMerchantUpdate(
        {
          mid: id,
          update: { refund: String(newStatus) },
          telemetry: await gettelemetry(),
        },
        token,
        navigate
      );
      console.log("Update response status:", res);
      if (res[1].Msg === "refund status Enabled") {
        fetchMerchantList({ token, page: pagination.page, search })
        setRefundButtons((prev) => ({
          ...prev,
          [id]: newStatus,
        }));
        toast.success("refund status Enabled")
      } else if (res[1].Msg === "refund status Disabled") {
        fetchMerchantList({ token, page: pagination.page, search })
        setRefundButtons((prev) => ({
          ...prev,
          [id]: newStatus,
        }));
        toast.success("refund status Disabled")
      } else {
        toast.error("refund status is not Updated")
      }
    } catch (error) {
      console.error("Error during API call:", error);
    }
  };

  const depositState = SbiMerchantList?.reduce((acc, item) => {
    if (item?.mid) {
      acc[item.mid] = item?.deposit === "1" ? 1 : 0;
    }
    return acc;
  }, {});

  const [depositButtons, setDepositButtons] = useState(depositState);
  const ClicksbiDepositUpdate = async (id) => {
    try {
      const newStatus = depositButtons[id] === 1 ? 0 : 1;

      const res = await sbiMerchantUpdate(
        {
          mid: id,
          update: { deposit: String(newStatus) },
          telemetry: await gettelemetry(),
        },
        token,
        navigate
      );
      console.log("Update response status:", res);
      if (res[1].Msg === "deposit status Enabled") {

        fetchMerchantList({ token, page: pagination.page, search })
        setDepositButtons((prev) => ({
          ...prev,
          [id]: newStatus,
        }));
        toast.success("Deposit status Enabled")
      }
      if (res[1].Msg === "deposit status Disabled") {
        fetchMerchantList({ token, page: pagination.page, search })
        setDepositButtons((prev) => ({
          ...prev,
          [id]: newStatus,
        }));
        toast.success("Deposit status Disabled")
      }
    } catch (error) {
      console.error("Error during API call:", error);

    }
  };

  const webhookState = SbiMerchantList?.reduce((acc, item) => {
    if (item?.mid) {
      acc[item.mid] = item?.webhook_status === "1" ? 1 : 0;
    }
    return acc;
  }, {});

  const [webhookButtons, setWebhookButtons] = useState(webhookState);
  const ClicksbiWebhookUpdate = async (id) => {
    try {
      const newStatus = webhookButtons[id] === 1 ? 0 : 1;

      const res = await sbiMerchantUpdate(
        {
          mid: id,
          update: { webhook_status: String(newStatus) },
          telemetry: await gettelemetry(),
        },
        token,
        navigate
      );
      console.log("Update response status:", res);
      if (res[1].Msg === "webhook status Enabled") {
        fetchMerchantList({ token, page: pagination.page, search })
        setWebhookButtons((prev) => ({
          ...prev,
          [id]: newStatus,
        }));
        toast.success("webhook status Enabled")
      }
      else if (res[1].Msg === "webhook status Disabled") {
        fetchMerchantList({ token, page: pagination.page, search })
        setWebhookButtons((prev) => ({
          ...prev,
          [id]: newStatus,
        }));
        toast.success("webhook status Disabled")
      } else {
        toast.error("webhook status could'nt update")
      }
    } catch (error) {
      console.error("Error during API call:", error);
    }
  };

  const channelState = SbiMerchantList?.reduce((acc, item) => {
    if (item?.mid) {
      acc[item.mid] = item?.channel === "55" ? 55 : 54;
    }
    return acc;
  }, {});

  const [channelButtons, setChannelButtons] = useState(channelState);
  const ClicksbiChannelUpdate = async (id) => {
    try {
      const newStatus = channelButtons[id] === 55 ? 54 : 55;

      const res = await sbiMerchantUpdate(
        {
          mid: id,
          update: { channel: String(newStatus) },
          telemetry: await gettelemetry(),
        },
        token,
        navigate
      );
      console.log("Update response status:", res);
      if (res[1].Msg === "Account status Enabled") {
        fetchMerchantList({ token, page: pagination.page, search })
        setChannelButtons((prev) => ({
          ...prev,
          [id]: newStatus,
        }));
        toast.success("Account status Enabled")
        newStatus()
      } else if (res[1].Msg === "Account status Disabled") {
        fetchMerchantList({ token, page: pagination.page, search })
        setChannelButtons((prev) => ({
          ...prev,
          [id]: newStatus,
        }));
        toast.success("Account status Disabled")
        newStatus()
      } else {
        toast.error(res[1].Error)
      }
    } catch (error) {
      console.error("Error during API call:", error);
    }
  };


  const flagBulkState = SbiMerchantList?.reduce((acc, item) => {
    if (item?.Bulk_api_flag !== undefined) {
      acc[item.id] = item.Bulk_api_flag === "1" ? 1 : 0;
    }
    return acc;
  }, {});

  const [bulkFlagButtons, setBulkFlagButtons] = useState(flagBulkState);

  const ClicksbiBulkFlagUpdate = async (id) => {
    try {
      const newStatus = bulkFlagButtons[id] === 1 ? 0 : 1;

      const res = await sbiMerchantBulkFlagUpdate(
        {
          update: { api_flag: String(newStatus) },
          telemetry: await gettelemetry(),
        },
        token,
        navigate
      );
      console.log("Update response status:", res);
      if (res[1].Status_code === "200") {
        fetchMerchantList({ token, page: pagination.page, search })
        setBulkFlagButtons((prev) => ({
          ...prev,
          [id]: newStatus,
        }));
        toast.success("Successfully api_flag updated")
      }
    } catch (error) {
      console.error("Error during API call:", error);
    }
  };

  const BulkStatusState = SbiMerchantList?.reduce((acc, item) => {
    if (item?.Bulk_status
      !== undefined) {
      acc[item.id] = item.Bulk_status
        === "1" ? 1 : 0;
    }
    return acc;
  }, {});

  const [bulkStatusButtons, setBulkStatusButtons] = useState(BulkStatusState);

  const ClicksbiBulkStatusUpdate = async (id) => {
    try {
      const newStatus = bulkStatusButtons[id] === 1 ? 0 : 1;

      const res = await sbiMerchantBulkFlagUpdate(
        {
          update: { status: String(newStatus) },
          telemetry: await gettelemetry(),
        },
        token,
        navigate
      );
      console.log("Update response status:", res);
      if (res[1].Status_code === "200") {
        fetchMerchantList({ token, page: pagination.page, search })
        setBulkStatusButtons((prev) => ({
          ...prev,
          [id]: newStatus,
        }));
        toast.success("Successfully status updated")
      }
    } catch (error) {
      console.error("Error during API call:", error);
    }
  };

  const handleView = (mid) => {
    console.log(mid);

    navigate("/sbiDashboard/merchant/fundView", {
      state: {
        midId: mid
      }
    })
  }

  const handleLien = (mid) => {
    console.log(mid);

    navigate("/sbiDashboard/merchant/addLien", {
      state: {
        midId: mid
      }
    })
  }

  const handlefund = (mid) => {
    console.log(mid);

    navigate("/sbiDashboard/merchant/LienList", {
      state: {
        midId: mid
      }
    })
  }

  const handleRates = (mid) => {
    console.log(mid);

    navigate("/sbiDashboard/merchant/editRates", {
      state: {
        midId: mid
      }
    })
  }

  const sbiMerchantLimitUpdate = async (mid) => {
    try {
      const response = await sbiMerchantLimit(
        {
          mid: mid,
          telemetry: await gettelemetry(),
        },
        token,
        navigate
      );
      console.log('limit is', response)
      if (Array.isArray(response)) {
        const statusCode = response[1]?.Status_code;
        if (statusCode === "402") {
          toast.error("Cannot update merchant limit; at least 10 successful payouts required. Current count: 9");
        } else {
          toast.success("Limit Updated Successfully");
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});


  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name) {
      newErrors.name = "TDR up to 500 is required";
    } else if (parseFloat(formData.name) < 5.00) {
      newErrors.name = "TDR up to 500 must be more than 5.00 or 5.00";
    }

    if (!formData.email) {
      newErrors.email = "500 to 1000 is required";
    } else if (parseFloat(formData.email) < 5.00) {
      newErrors.email = "500 to 1000 must be more than 5.00 or 5.00";
    }

    if (!formData.password) {
      newErrors.password = "More than 1000 is required";
    } else if (parseFloat(formData.password) < 0.0050) {
      newErrors.password = "More than 1000 must be more than 0.0050 or 0.0050";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const [selectedId, setSelectedId] = useState(null);
  const handleOpen = (id) => {
    setSelectedId(id)
    setApproveOpen(prev => !prev);
  };

  const fetchsbiRates = async ({ token }, mid) => {
    if (!validateForm()) {
      return;
    }

    try {
      const response = await editRates(
        {
          mid: mid,
          TDR_UpTo500: formData.name,
          TDR_501to1000: formData.email,
          tdr: formData.password,
        },
        token,
        navigate
      );

      if (response[1]?.Status_code === '200') {
        fetchMerchantList({ token, page: pagination.page, search })
        toast.success('Markup Successfully updated');
        handleOpen()
        setFormData({
          name: "",
          email: "",
          password: ""
        });
      }
      if (response?.Status_code === '402') {
        toast.error(response?.Error);
      }

      if (response && Array.isArray(response)) {
        dispatch(sbiRatesSuccess(response));
      } else {
        dispatch(sbiRatesSuccess([]));
      }
    } catch (error) {
      dispatch(sbiRatesSuccess([]));
      console.error(error);
    }
  };

  const handlePreviousPage = () => {
    if (pagination.page > 0) {
      setPagination((prevState) => ({
        ...prevState,
        page: prevState.page - 1,
      }));
    }
  };

  const handleNextPage = () => {
    if (pagination.page < Math.ceil(pagination.totalCount / 30) - 1) {
      setPagination((prevState) => ({
        ...prevState,
        page: prevState.page + 1,
      }));
    }
  };

  return (
    <LoaderWrapper isLoading={loader}>
      <div>
        <Link to="/sbiDashboard/merchant/addmerchant">
          <button className='add_merchant_btn'>Add Merchant</button>
        </Link>

        {/* <div className='flex flex-wrap mt-16 gap-y-20 gap-5'>
        <div className='tablesadd__viewContainer w-96'>
          <div className='tableHeader__section flex items-center justify-between px-5'>
            <span className='tableHeader__title block'>API</span>
            <span className='tableHeader__title block'>PROCESS STATUS</span>
          </div>
          <div className='table__container flex px-20 justify-between mb-8 mt-16'>
          <div className='flex gap-10'>
  <button
    key={id}
    className={bulkFlagButtons[id] === 1 ? "on__btn" : "off__btn"} 
    onClick={() => {
      ClicksbiBulkFlagUpdate(id); 
    }}
  >
    {bulkFlagButtons[id] === 1 ? "ON" : "OFF"}
  </button>
</div>
            <div className='flex gap-10'>
           <button
  key={id}
  className={bulkStatusButtons[id] === 1 ? "on__btn" : "off__btn"}
  onClick={() => {
    ClicksbiBulkStatusUpdate(id);
  }}
>
   {bulkStatusButtons[id] === 1 ? "ON" : "OFF"}
</button>
            </div>
            
          </div>
        </div>
  
        <div className='tablesadd__viewContainer'>
          <div className='tableHeader__section flex items-center justify-between px-5'>
            <span className='tableHeader__title block'>Nodal Balance</span>
            <span className='tableHeader__title block'>Escrow Balance</span>
          </div>
          <div className='table__container flex justify-between mb-8 mt-16'>
            <div className='table__content__nodel'>678768519.72</div>
            <div className='table__content__nodel'>60895454.93</div>
          </div>
        </div>
  
        <div className='tablesadd__viewContainer'>
          <div className='tableHeader__section border-right flex items-center justify-between px-5'>
            <span className='tableHeader__title block'>Refund Amount</span>
            <span className='tableHeader__title block'>Actual Amount</span>
          </div>
          <div className='table__container flex justify-between mb-8 mt-16'>
            <div className='table__content__nodel'>678768519.72</div>
            <div className='table__content__nodel'>60895454.93</div>
          </div>
        </div>
      </div> */}
        <div className='flex items-center justify-between px-1 pt-5'>
          <span className='tableHeader__title text-black block'>SBI - PAYOUT MERCHANTS</span>
          <div className="search__container flex items-center px-4">
            <input
              type="text"
              placeholder="Search MID"
              className="border rounded py-1 px-2"
              value={search}
              onChange={handleSearch}
              onKeyUp={onPressEnter}
            />
            {search && (
              <button
                onClick={handleClear}
                className="text-white hover:text-gray-300 focus:outline-none"
              >
                <AiOutlineClose size={20} />
              </button>
            )}
            <button
              style={{ color: "#fff" }}
              className="ml-2"
              onClick={onSearch}
            >
              <FiSearch />
            </button>
          </div>
        </div>
        <div className=''>
          <div className='tableList__container'>

            <table>
              <thead>
                <tr>
                  <th>S.No</th>
                  <th>Created At</th>
                  <th>TDR Rates</th>
                  <th>Deposit</th>
                  <th>Refund</th>
                  <th>Bulk Payout</th>
                  <th>Merchant</th>
                  <th>Balance</th>
                  <th>Lien</th>
                  <th>API Flag</th>
                  <th>Status</th>
                  <th>WEBHOOK</th>
                  <th>SOURCE</th>
                  <th>DAY LIMIT / PER TRANS LIMIT</th>
                  <th>TODAY SUCCESS VALUE</th>
                  <th>TODAY SUCCESS COUNT</th>
                  <th>Center Account / IPV4</th>
                  <th>VIEW FUNDS HISTORY</th>
                  <th>DETAILED VIEW</th>
                  <th>Account Status</th>
                </tr>
              </thead>
              <tbody>
                {SbiMerchantList?.length > 0 ? (
                  SbiMerchantList?.slice(1).map((item, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td>{item?.created_at}</td>
                      <td>
                        {/* <button onClick={() => handleRates(item?.mid)} className='bg-blue-600 text-gray-100 py-1 px-2 rounded-sm'>Edit Rates</button> */}
                        {hasPermission ? (<button className='bg-blue-600 text-gray-100 py-1 px-2 rounded-sm' onClick={() => { handleOpen(item?.mid) }}>Edit Rates</button>) : (
                          <span>-</span>
                        )}
                      </td>
                      <td>
                        {hasPermission ? (
                          <button key={item.mid} className={`${item?.deposit === "1" ? "bg-green-600 text-white" : "bg-red-600 text-white"} py-1 px-2 font-semibold rounded-md`}
                            onClick={() => ClicksbiDepositUpdate(item?.mid)}
                          >
                            {item?.deposit === "1" ? "Enable" : "Disable"}
                          </button>
                        ) : (
                          <>
                            {item?.deposit === "1" && (
                              <span className="bg-green-500 text-white px-2 rounded-md font-semibold">ON</span>
                            )}
                            {item?.deposit === "0" && (
                              <span className="bg-red-500 text-white px-2 rounded-md font-semibold">OFF</span>
                            )}
                          </>
                        )}
                      </td>
                      <td>
                        {hasPermission ? (<button key={item.mid} className={`${item?.refund === "1" ? "bg-green-600 text-white" : "bg-red-600 text-white"
                          } py-1 px-2 font-semibold rounded-md`} onClick={(e) => { ClicksbiRefundUpdate(item?.mid) }}>
                          {item?.refund === "1" ? "Enable" : "Disable"}
                        </button>) : (
                          <>
                            {item?.refund === "1" && (
                              <span className="bg-green-500 text-white px-2 rounded-md font-semibold">Enable</span>
                            )}
                            {item?.refund === "0" && (
                              <span className="bg-red-500 text-white px-2 rounded-md font-semibold">Disable</span>
                            )}
                          </>
                        )}
                      </td>
                      <td>
                        {hasPermission ? (<button key={item.mid} className={`${item?.bulk === "1" ? "bg-green-600 text-white" : "bg-red-600 text-white"
                          } py-1 px-2 font-semibold rounded-md`} onClick={(e) => { ClicksbiBulkUpdate(item?.mid) }}>
                          {item?.bulk === "1" ? "ON" : "OFF"}
                        </button>) : (
                          <>
                            {item?.bulk === "1" && (
                              <span className="bg-green-500 text-white px-2 rounded-md font-semibold">ON</span>
                            )}
                            {item?.bulk === "0" && (
                              <span className="bg-red-500 text-white px-2 rounded-md font-semibold">OFF</span>
                            )}
                          </>
                        )}
                      </td>
                      <td>
                        <span className='block'>{item?.business_name}({item?.mid})</span>
                        <span className='block'>{item?.email}</span>
                        <span className='block'>{item?.pan}</span>
                        <span className='block'>TDR_UpTo500 | TDR_501to1000 | TDR</span>
                        <span className='block'>{item?.TDR_UpTo500} | {item?.TDR_501to1000} | {item?.tdr}</span>
                      </td>
                      <td>
                        <span className='block'>₹ 0.00</span>
                      </td>
                      {hasPermission ? (
                        <td>
                          <button onClick={() => handleLien(item.mid)} className='bg-red-600 text-gray-100 py-1 my-1 px-2 block rounded-sm'>+ Add Lien</button>


                          <button onClick={() => handlefund(item?.mid)} className='bg-green-600 text-gray-100 py-1 px-2 rounded-sm'>History</button>

                        </td>) : (
                        <td>
                          <span>-</span>
                        </td>
                      )}
                      <td>
                        {hasPermission ? (<button key={item.mid} className={`${item?.api_flag === "1" ? "bg-green-600 text-white" : "bg-red-600 text-white"
                          } py-1 px-2 font-semibold rounded-md`} onClick={(e) => { ClicksbiFlagUpdate(item?.mid) }}>
                          {item?.api_flag === "1" ? "ON" : "OFF"}
                        </button>) : (
                          <>
                            {item?.api_flag === "1" && (
                              <span className="bg-green-500 text-white px-2 rounded-md font-semibold">ON</span>
                            )}
                            {item?.api_flag === "0" && (
                              <span className="bg-red-500 text-white px-2 rounded-md font-semibold">OFF</span>
                            )}
                          </>
                        )}
                      </td>
                      <td>
                        {hasPermission ? (<button key={item.mid} className={`${item?.status === "1" ? "bg-green-600 text-white" : "bg-red-600 text-white"
                          } py-1 px-2 font-semibold rounded-md`} onClick={(e) => { ClicksbiStatusUpdate(item?.mid) }}>
                          {item?.status === "1" ? "ON" : "OFF"}
                        </button>) : (
                          <>
                            {item?.status === "1" && (
                              <span className="bg-green-500 text-white px-2 rounded-md font-semibold">ON</span>
                            )}
                            {item?.status === "0" && (
                              <span className="bg-red-500 text-white px-2 rounded-md font-semibold">OFF</span>
                            )}
                          </>
                        )}
                      </td>

                      <td>
                        <span className='block'>{item?.webhook_url}</span>
                        {hasPermission ? (<button key={item.mid} className={`${item?.webhook_status === "1" ? "bg-green-600 text-white" : "bg-red-600 text-white"
                          } py-1 px-2 font-semibold rounded-md`} onClick={() => ClicksbiWebhookUpdate(item?.mid)}>
                          {item?.webhook_status === "1" ? "Enable" : "Disable"}
                        </button>) : (
                          <>
                            {item?.status === "1" && (
                              <span className="bg-green-500 text-white px-2 rounded-md font-semibold">Enable</span>
                            )}
                            {item?.status === "0" && (
                              <span className="bg-red-500 text-white px-2 rounded-md font-semibold">Disable</span>
                            )}
                          </>
                        )}
                      </td>
                      <td>
                        {item?.source === "1" && (
                          <button className='bg-gray-700 text-gray-100 py-1 px-2 rounded-sm'>SBI</button>
                        )}
                      </td>
                      <td>
                        <span className='block'>10000.00 / 1000.00</span>
                        {hasPermission ? (<button onClick={() => sbiMerchantLimitUpdate(item?.mid)} className='bg-blue-600 text-gray-100 py-1 px-2 rounded-sm'>Update Limit</button>) : (
                          <span>-</span>
                        )}
                      </td>
                      <td>{item?.today_value}</td>
                      <td>{item?.tdaysuccess_count}</td>
                      <td>
                        <button className='bg-orange-600 text-gray-100 py-1 px-2 rounded-sm'>pending</button>
                      </td>
                      <td>
                        {hasPermission ? (<button className='bg-purple-600 text-gray-100 py-1 px-2 rounded-sm' onClick={() => handleView(item.mid)}>View</button>) : (
                          <span>-</span>
                        )}
                      </td>
                      <td>
                        <button className='bg-gray-600 text-gray-100 py-1 px-2 rounded-sm'>View</button>
                      </td>
                      <td>
                        {hasPermission ? (<button key={item.mid} className={`${item?.channel === "55" ? "bg-green-600 text-white" : "bg-red-600 text-white"
                          } py-1 px-2 font-semibold rounded-md`} onClick={() => ClicksbiChannelUpdate(item?.mid)}>
                          {item?.channel === "55" ? "Activate" : "Deactivate"}
                        </button>) : (
                          <>
                            {item.channel === "55" ? (
                              <span className="bg-green-500 text-white px-2 rounded-md font-semibold">Activate</span>
                            ) : (
                              <span className="bg-red-500 text-white px-2 rounded-md font-semibold">Activate</span>
                            )}
                          </>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="10" className="text-center py-4">
                      No Data Found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {SbiMerchantList?.length > 0 && (
          <div className="flex justify-center items-center my-4">
            <button
              className="bg-gray-500 text-white px-3 py-1 rounded mr-4 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handlePreviousPage}
              disabled={pagination.page === 0}
            >
              Previous
            </button>
            <span>
              Page {pagination.page + 1} of{" "}
              {Math.ceil(pagination.totalCount / 30)}
            </span>
            <button
              className="bg-gray-500 text-white px-3 py-1 rounded ml-4 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleNextPage}
              disabled={
                pagination.page === Math.ceil(pagination.totalCount / 30) - 1
              }
            >
              Next
            </button>
          </div>
        )}

        <div className={`approve__container1 pl-10 mr-10 ${approveOpen ? "open" : ""}`}>
          <div>

          </div>

          <div className='tables__viewContainer tables__viewContainer1  mt-52'>
            <button onClick={handleOpen} className="text-xl editrate_btn text-black font-semibold mx-auto">
              <IoCloseSharp />
            </button>
            <div className='tableHeader__section flex items-center justify-between px-5'>
              <span className='tableHeader__title block'>EDIT Payout Rates</span>
            </div>
            <div className='table__container mt-16'>
              <div className="flex-1 min-h-0 p-5">
                <form>
                  <div className="mb-4">
                    <label className="block text-xs font-normal mb-2" htmlFor="name">
                      ( Up to 500 ) <span className="text-red-500">*</span>
                    </label>
                    <input
                      className="text-xs font-normal w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#392675]"
                      type="number"
                      name="name"
                      id="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                  </div>

                  <div className="mb-4">
                    <label className="block text-xs font-normal mb-2" htmlFor="email">
                      ( 501 to 1000 ) <span className="text-red-500">*</span>
                    </label>
                    <input
                      className="text-xs font-normal w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#392675]"
                      type="number"
                      name="email"
                      id="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                  </div>

                  <div className="mb-4">
                    <label className="block text-xs font-normal mb-2" htmlFor="password">
                      TDR ( Greater than 1000) <span className="text-red-500">*</span>
                    </label>
                    <input
                      className="text-xs font-normal w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#392675]"
                      type="number"
                      name="password"
                      id="password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                    />
                    {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                  </div>

                  <div className="mt-4">
                    <button
                      className="text-xs bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                      type="submit"
                      onClick={(e) => {
                        e.preventDefault();
                        fetchsbiRates({ token }, selectedId);
                      }}
                    >
                      Update
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
          <button onClick={handleOpen} className="text-xl text-white font-semibold mx-auto">
            <IoCloseSharp />
          </button>
        </div>

      </div>
    </LoaderWrapper>
  );
};

export default SbiMerchant;
