import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import ContactInfo from './ContactInfo';
import BusinessOverview from './BusinessOverview';
import BankAccount from './BankAccount';
import PersonalKYC from './PersonalKYC';
import { viewKycInfo } from '../MerchantSlice';
import { ToastSuccess } from '../../../utilities/toast';
import { fetchViewKycStatus, kycApprovalandRejected } from '../../../utilities/axios';

const SubmitAction = (props) => {
  const [selectedRadio, setSelectedRadio] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(false); 
  const [loader, setLoader] = useState(false);
  const token = useSelector((state) => state.login?.login?.token);
  const navigate = useNavigate();
  const { id, kycStatus } = useParams();
  const dispatch = useDispatch();
  const kycInfo = useSelector((state) =>
    state.merchant.kycInfo?.length > 1 ? state.merchant.kycInfo[1] : {}
  );

  const handleOptionChange = (option) => {
    setSelectedRadio(option);
    setReason(""); 
    setError(""); 
  };

  
        useEffect(() => {
            if (token && id) {
              fetchViewKycStatusDetails1({ token, mid: id });
            };
         }, [id, token]);
  
  const fetchViewKycStatusDetails1 = async ({ token, mid, }) => {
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
  

  const fetchActionKycStatusDetails = async ({ token, mid }) => {

     if (!confirm) {
        setError("You must confirm before submitting.");
        return;
      }    

    if (selectedRadio === "4" && !reason.trim()) {
      setError("Please provide a reason for rejection.");
      return;
    }

    try {
      setLoader(true);
      const response = await kycApprovalandRejected(
        {
          mid: mid,
          activate_status: selectedRadio,
        },
        token,
        navigate
      );
      if(response[1].Status === "200"){
         console.log("Payout Sender Account Approved");
         ToastSuccess(response.headers)
         navigate("/merchant");
      } else {
        dispatch(viewKycInfo([]));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoader(false);
    }
  };

  return (
    <div className='mt-2'>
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
            <BusinessOverview data={kycInfo?.Business_Overview} kycStatus={kycStatus} />
            <hr />
            <BankAccount data={kycInfo?.account_details} kycStatus={kycStatus} />
            <hr />
            {/* <BBPS kycStatus={kycStatus} />
            <hr /> */}
            <PersonalKYC data={kycInfo?.Personal_KYC} kycStatus={kycStatus} />
            <hr />
          </div>
        </div>
      </div>

      <div className="">
        <div className="flex gap-6 mt-4">
          <div className="flex items-center">
            <input
              type="radio"
              id="approve"
              name="action"
              value="2"
              checked={selectedRadio === '2'}
              onChange={() => handleOptionChange('2')}
              className="h-5 w-5"
            />
            <label htmlFor="approve" className="ml-2 text-slate-600 cursor-pointer">
              Approve
            </label>
          </div>
          <div className="flex items-center">
            <input
              type="radio"
              id="reject"
              name="action"
              value="4"
              checked={selectedRadio === '4'}
              onChange={() => handleOptionChange('4')}
              className="h-5 w-5"
            />
            <label htmlFor="reject" className="ml-2 text-slate-600 cursor-pointer">
              Reject
            </label>
          </div>
        </div>

        {selectedRadio === '4' && (
          <div className="mt-6">
            <h4 className="text-md font-semibold">Rejected Reason</h4>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full min-h-[150px] resize-y border-2 border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-[#392675]"
              placeholder="Enter reason for rejection..."
            />
          </div>
        )}

        {error && <div className="text-red-500 mt-2">{error}</div>}

        <div className="mt-4">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={confirm}
              onChange={() => setConfirm(!confirm)}
              className="h-5 w-5"
            />
            <span className="text-slate-600">I confirm the action</span>
          </label>
        </div>

        <div className="mt-4">
          <button
            onClick={() => fetchActionKycStatusDetails({ token, mid: id })}
            className="px-6 py-2 bg-[#392675] text-white rounded-lg focus:outline-none transform transition-all duration-150 ease-in-out active:scale-105"
            disabled={loader} // Disable button while submitting
          >
            {loader ? 'Submitting...' : 'Submit'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SubmitAction;
