import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import ContactInfo from "./ContactInfo";
import BusinessOverview from "./BusinessOverview";
import BankAccount from "./BankAccount";
import PersonalKYC from "./PersonalKYC";
import { rejectReasonSuccess, viewKycInfo } from "../MerchantSlice";
import { fetchViewKycStatus, rejectReason } from "../../../utilities/axios";

const RejectedView = (props) => {
    const reasonList = useSelector((state) => state.merchant?.rejectReasonList);
    const token = useSelector((state) => state.login?.login?.token);
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const location = useLocation();
  const { midId } = location.state || {};
  
  const { id, kycStatus } = useParams();
  const kycInfo = useSelector((state) =>
    state.merchant.kycInfo?.length > 1 ? state.merchant.kycInfo[1] : {}
  );
  const [loader, setLoader] = useState(false);

  useEffect(() => {
    if (token && id) {
      fetchViewKycStatusDetails({ token, mid: id });
    }
  }, [id, token]);

  const fetchViewKycStatusDetails = async ({ token, mid }) => {
    try {
      setLoader(true);
      const response = await fetchViewKycStatus(
        {
          mid,
        },
        token,
        navigate
      );
      if (response && Array.isArray(response)) {
        dispatch(viewKycInfo(response));
      } else {
        dispatch(viewKycInfo([]));
      }
    } catch (error) {
      dispatch(viewKycInfo([]));
      console.error(error);
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    if (token && id) {
      fetchRejectReason({ token, mid: id});
    }
  }, [id,token]);

  const fetchRejectReason = async ({ token, mid }) => {
    try {
      const response = await rejectReason(
        {
          mid,
        },
        token,
        navigate
      );

      if (response && Array.isArray(response)) {
        dispatch(rejectReasonSuccess(response));
        console.log('fund history is', response);
      } else {
        dispatch(rejectReasonSuccess([]));
      }
    } catch (error) {
      dispatch(rejectReasonSuccess([]));
      console.error(error);
    }
  };
  return (
    <div>
      <div className="relative flex flex-col min-w-0 mb-6 word-wrap-break-word bg-white border border-gray-300 rounded-md">
        <div className="p-3.5 mb-0 border-b border-gray-300 bg-white">
          <h5 className="text-lg font-semibold uppercase">
            KYC - {kycInfo?.Contact_info?.merchant_id}
          </h5>
        </div>

        <div className="p-5">
          <div className="mb-4">
            <ContactInfo data={kycInfo?.Contact_info} kycStatus={kycStatus} />
            <hr />

            <BusinessOverview
              data={kycInfo?.Business_Overview}
              kycStatus={kycStatus}
            />
            <hr />

            <BankAccount
              data={kycInfo?.account_details}
              kycStatus={kycStatus}
            />
            <hr />

            {/* <BBPS kycStatus={kycStatus} />
            <hr /> */}

            <PersonalKYC data={kycInfo?.Personal_KYC} kycStatus={kycStatus} />
            <hr />
           
            {/* <RejectedReason kycStatus={kycStatus} /> */}
            <hr />
          
            {/* <Action kycStatus={kycStatus} /> */}
            <h5 className="text-xl font-semibold mt-4">Rejected Reason</h5>
            <div className="overflow-x-auto">
                <table className="table table-bordered table-striped table-auto w-full mb-4 border border-gray-300">
                    <thead>
                        <tr>
                            <th className="px-4 py-2 text-left">Date</th>
                            <th className="px-4 py-2 text-left">Merchant</th>
                            <th className="px-4 py-2 text-left">Admin</th>
                            <th className="px-4 py-2 text-left">Description</th>
                        </tr>
                    </thead>
                    <tbody>
                    {reasonList?.length > 1 ? (
                reasonList?.slice(1).map((item, index) => (
                  <tr key={index}>
                            <td className="px-4 py-2">{item?.date}</td>
                            <td className="px-4 py-2">{item?.mid}</td>
                            <td className="px-4 py-2">{item?.Admin}</td>
                            <td className="px-4 py-2">{item?.description}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan='10' className='text-center py-4'>
                    No Data Found
                  </td>
                </tr>
              )}
                    </tbody>
                </table>
            </div>
            
          </div>
        </div>
      </div>
    </div>
  );
};

export default RejectedView;
