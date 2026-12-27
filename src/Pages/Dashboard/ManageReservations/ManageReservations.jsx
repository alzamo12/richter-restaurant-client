
import React, { useState } from 'react';
import SectionTitle from '../../../components/SectionTitle/SectionTitle';
import useAxiosSecure from '../../../hooks/useAxiosSecure';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Swal from 'sweetalert2';

const ManageReservations = () => {

    const [dateFilter, setDateFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");

    const axiosSecure = useAxiosSecure();
    const queryClient = useQueryClient();

    // Fetch reservations
    const {
        data: { reservations = [] } = {},
        isPending: loading
    } = useQuery({
        queryKey: ['reservations', dateFilter, statusFilter],
        queryFn: async () => {
            const res = await axiosSecure.get(
                `/reservations?dateFilter=${dateFilter}&status=${statusFilter}`
            );

            return res.data;
        }
    });

    // Update reservation status
    const statusMutation = useMutation({
        mutationFn: async ({ id, status }) => {
            const res = await axiosSecure.patch(
                `/reservations/${id}/status`,
                { status }
            );

            return res.data;
        },

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['reservations']
            });

            Swal.fire({
                icon: 'success',
                title: 'Status Updated!',
                text: 'Reservation status has been updated successfully.',
                confirmButtonColor: '#D1A054'
            });
        },

        onError: (error) => {
            Swal.fire({
                icon: 'error',
                title: 'Update Failed!',
                text: error.response?.data?.message || 'Something went wrong.',
                confirmButtonColor: '#D1A054'
            });
        }
    });

    // Confirm before updating status
    const handleStatusChange = async (item, newStatus) => {

        if (item.status === newStatus) return;

        const result = await Swal.fire({
            title: 'Are you sure?',
            text: `Change reservation status from ${item.status} to ${newStatus}?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#D1A054',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, update it!',
            cancelButtonText: 'Cancel'
        });

        if (result.isConfirmed) {
            statusMutation.mutate({
                id: item._id,
                status: newStatus
            });
        }
    };

    // Reusable filter button styling
    const getFilterClass = (active) => {
        return `flex-1 sm:flex-none px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${active
                ? "bg-[#D1A054] text-white shadow-md"
                : "text-[#9A713A] hover:bg-[#D1A054]/15"
            }`;
    };

    return (
        <div className='md:px-20 md:mx-32'>

            <SectionTitle
                heading="Manage All reservations"
                subHeading="Check it!!"
            />

            {/* Filters */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 my-6 px-4">

                {/* Date Filter */}
                <div className="w-full sm:w-auto">
                    <p className="text-xs font-semibold text-gray-500 mb-2 uppercase">
                        Filter by date
                    </p>

                    <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F8F1E6] border border-[#D1A054]/30">
                        {[
                            { label: "Newest", value: "newest" },
                            { label: "Previous", value: "oldest" },
                            { label: "All", value: "all" }
                        ].map((option) => (
                            <button
                                key={option.value}
                                onClick={() => setDateFilter(option.value)}
                                className={getFilterClass(
                                    dateFilter === option.value
                                )}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Status Filter */}
                <div className="w-full sm:w-auto">
                    <p className="text-xs font-semibold text-gray-500 mb-2 uppercase">
                        Filter by status
                    </p>

                    <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F8F1E6] border border-[#D1A054]/30">
                        {[
                            { label: "Pending", value: "pending" },
                            { label: "Confirmed", value: "confirmed" },
                            { label: "Rejected", value: "rejected" },
                            { label: "All", value: "all" }
                        ].map((option) => (
                            <button
                                key={option.value}
                                onClick={() => setStatusFilter(option.value)}
                                className={getFilterClass(
                                    statusFilter === option.value
                                )}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>

            </div>

            {/* Reservations Table */}
            {loading ? (

                <div className="flex justify-center mt-10">
                    <span className="loading loading-ring loading-xl"></span>
                </div>

            ) : reservations.length === 0 ? (

                <div className='text-lg font-medium text-center mt-10'>
                    No reservations available
                </div>

            ) : (

                <div className="overflow-x-auto bg-white max-h-[70vh] lg:h-[650px]">
                    <table className="table rounded-3xl">

                        {/* Head */}
                        <thead className="bg-[#D1A054] text-white rounded-3xl sticky top-0 z-30">
                            <tr className="uppercase inter font-semibold text-xs md:text-[16px] rounded-3xl">
                                <th>#</th>
                                <th>Customer</th>
                                <th>Date & Time</th>
                                <th>Guests</th>
                                <th>Price</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody className="inter text-sm md:text-lg">

                            {reservations.map((item, index) => (

                                <tr className="hover" key={item._id}>

                                    <th>{index + 1}</th>

                                    {/* Customer */}
                                    <td>
                                        <div className="min-w-[110px]">
                                            <p className="font-semibold truncate max-w-[120px]">
                                                {item.name}
                                            </p>

                                            <p className="text-xs text-gray-500 truncate max-w-[120px]">
                                                {item.phone}
                                            </p>
                                        </div>
                                    </td>

                                    {/* Date & Time */}
                                    <td>
                                        <div className="min-w-[100px]">
                                            <p className="font-medium">
                                                {new Date(item.date).toLocaleDateString("en-GB")}
                                            </p>

                                            <p className="text-xs text-gray-500">
                                                {item.time}
                                            </p>
                                        </div>
                                    </td>

                                    {/* Guests */}
                                    <td>{item.guest}</td>

                                    {/* Price */}
                                    <td className="font-semibold">
                                        ${item.totalPrice}
                                    </td>

                                    {/* Status Update */}
                                    <td>
                                        <select
                                            aria-label={`Change status for ${item.name}`}
                                            value={item.status}
                                            disabled={statusMutation.isPending}
                                            onChange={(e) =>
                                                handleStatusChange(
                                                    item,
                                                    e.target.value
                                                )
                                            }
                                            className={`select select-xs sm:select-sm font-semibold rounded-lg border-0 outline-none ${item.status === "pending"
                                                    ? "bg-yellow-100 text-yellow-700"
                                                    : item.status === "confirmed"
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-red-100 text-red-700"
                                                }`}
                                        >
                                            <option value="pending">
                                                Pending
                                            </option>

                                            <option value="confirmed">
                                                Confirmed
                                            </option>

                                            <option value="rejected">
                                                Rejected
                                            </option>
                                        </select>
                                    </td>

                                </tr>

                            ))}

                        </tbody>
                    </table>
                </div>

            )}

        </div>
    );
};

export default ManageReservations;
