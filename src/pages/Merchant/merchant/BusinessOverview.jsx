import React from "react";

const BusinessOverview = ({ data }) => {
  return (
    <>
      <h5 className="text-xl font-semibold my-4">Business Overview</h5>
      <div className="overflow-x-auto">
        <table className="vertical-table table table-bordered table-striped table-auto w-full mb-4 border border-gray-300">
          <tbody>
            <tr>
              <th className="p-4 text-left border-b border-gray-300">
                Business Category
              </th>
              <td className="p-4 text-left border-b border-gray-300">
                {data?.business_category || "-"}
              </td>
            </tr>
            <tr>
              <th className="px-4 py-4 border-gray-300 text-left border-b">APP Link</th>
              <td className="px-4 py-4 border-gray-300 text-left border-b">
                {data?.app_link || "-"}
              </td>
            </tr>
            <tr>
              <th className="px-4 py-4 border-gray-300 text-left border-b">Payments via</th>
              <td className="px-4 py-4 border-gray-300 text-left border-b">
                {data?.accepting_payments || "-"}
              </td>
            </tr>
            <tr>
              <th className="px-4 py-4 border-gray-300 text-left border-b">Website URL</th>
              <td className="px-4 py-4 border-gray-300 text-left border-b">{data?.website_url || "-"}</td>
            </tr>
            <tr>
              <th className="px-4 py-4 border-gray-300 text-left border-b">Android App URL</th>
              <td className="px-4 py-4 border-gray-300 text-left border-b">{data?.android_app_url || "-"}</td>
            </tr>
            <tr>
              <th className="px-4 py-4 border-gray-300 text-left border-b">IOS App URL</th>
              <td className="px-4 py-4 border-gray-300 text-left border-b">{data?.ios_app_url || "-"}</td>
            </tr>
            <tr>
              <th className="px-4 py-4 border-gray-300 text-left border-b">
                Business Description
              </th>
              <td className="px-4 py-4 border-gray-300 text-left border-b">
                {data?.business_description || "-"}
              </td>
            </tr>
            <tr>
              <th className="px-4 py-4 border-gray-300 text-left border-b">Business Name</th>
              <td className="px-4 py-4 border-gray-300 text-left border-b">
                {data?.business_name || "-"}
              </td>
            </tr>
            <tr>
              <th className="px-4 py-4 border-gray-300 text-left border-b">Address</th>
              <td className="px-4 py-4 border-gray-300 text-left border-b">
                {data?.address || "-"}
              </td>
            </tr>
            <tr>
              <th className="px-4 py-4 border-gray-300 text-left border-b">Pincode</th>
              <td className="px-4 py-4 border-gray-300 text-left border-b">
                {data?.pincode || "-"}
              </td>
            </tr>
            <tr>
              <th className="px-4 py-4 border-gray-300 text-left border-b">City</th>
              <td className="px-4 py-4 border-gray-300 text-left border-b">
                {data?.city || "-"}
              </td>
            </tr>
            <tr>
              <th className="px-4 py-4 border-gray-300 text-left border-b">State</th>
              <td className="px-4 py-4 border-gray-300 text-left border-b">
                {" "}
                {data?.state || "-"}
              </td>
            </tr>
            <tr>
              <th className="px-4 py-4 border-gray-300 text-left border-b">Country</th>
              <td className="px-4 py-4 border-gray-300 text-left border-b">
                {data?.country || "-"}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
};

export default BusinessOverview;
