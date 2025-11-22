import React, { useEffect, useState } from 'react';
import DataTable from 'react-data-table-component';
import { useDebounce } from '../../hooks/useDebounce';
import { ApiHandler } from '../../lib/ApiHandler';
import { useNavigate } from 'react-router-dom';
import ConfirmationModal from '../modals/ConfirmationModal';
import { toast } from 'react-toastify';
import { paths } from '../../config/paths';

interface Timezone {
  name: string;
  offset: number;
  dstOffset: number;
  lastUpdated: string;
}

interface User {
  _id: string;
  name: string;
  email?: string;
  phoneNumber: string;
  timezone: Timezone;
  todayChatCount: number;
  chatCount: number;
  age: number;
  gender: string;
  language: string;
  createdAt: string;
  height_cm: number;
  weight_kg: number;
  status: 'active' | 'inactive' | 'blocked';
}

const UserTable: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [sortField, setSortField] = useState<string>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const [total, setTotal] = useState(0);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  // const [userDetailsModal, setUserDetailsModal] = useState<{
  //   isOpen: boolean;
  //   user: User | null;
  // }>({ isOpen: false, user: null });

  
  const navigate = useNavigate();

  const CustomPagination = ({
    rowsPerPage,
    rowCount,
    onChangePage,
    currentPage,
  }: {
    rowsPerPage: number;
    rowCount: number;
    onChangePage: (page: number) => void;
    currentPage: number;
  }) => {
    const totalPages = Math.ceil(rowCount / rowsPerPage);

    const getVisiblePages = () => {
      const pages: number[] = [];
      if (totalPages <= 5) {
        for (let i = 1; i <= totalPages; i++) pages.push(i);
      } else {
        const start = Math.max(1, currentPage - 2);
        const end = Math.min(totalPages, currentPage + 2);
        for (let i = start; i <= end; i++) pages.push(i);
      }
      return pages;
    };

    const visiblePages = getVisiblePages();
    const isPrevDisabled = currentPage === 1;
    const isNextDisabled = currentPage === totalPages || totalPages === 0;

    return (
      <div className="flex justify-center items-center gap-2 mt-4">
        <span
          onClick={() => {
            if (!isPrevDisabled) onChangePage(currentPage - 1);
          }}
          aria-disabled={isPrevDisabled}
          className={`px-3 py-1 rounded fa fa-chevron-left ${isPrevDisabled
            ? 'text-gray-400 cursor-not-allowed pointer-events-none bg-gray-100'
            : 'bg-gray-200 hover:bg-gray-300 cursor-pointer'
            }`}
        ></span>

        {visiblePages.map((pageNum) => (
          <span
            key={pageNum}
            onClick={() => onChangePage(pageNum)}
            className={`px-3 py-1 rounded cursor-pointer ${pageNum === currentPage
              ? 'bg-blue-500 text-white'
              : 'bg-gray-200 hover:bg-gray-300'
              }`}
          >
            {pageNum}
          </span>
        ))}

        {totalPages > 5 && currentPage + 2 < totalPages && <span>...</span>}
        {totalPages > 5 && currentPage + 2 < totalPages && (
          <span
            onClick={() => onChangePage(totalPages)}
            className={`px-3 py-1 rounded cursor-pointer ${currentPage === totalPages
              ? 'bg-blue-500 text-white'
              : 'bg-gray-200 hover:bg-gray-300'
              }`}
          >
            {totalPages}
          </span>
        )}

        <span
          onClick={() => {
            if (!isNextDisabled) onChangePage(currentPage + 1);
          }}
          aria-disabled={isNextDisabled}
          className={`px-3 py-1 rounded fa fa-chevron-right ${isNextDisabled
            ? 'text-gray-400 cursor-not-allowed pointer-events-none bg-gray-100'
            : 'bg-gray-200 hover:bg-gray-300 cursor-pointer'
            }`}
        ></span>
      </div>
    );
  };

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await ApiHandler<{
          data: User[];
          pagination: { total: number; page: number; limit: number; totalPages: number };
        }>({
          method: 'GET',
          url: '/admin/users',
          params: {
            page,
            limit: perPage,
            search: debouncedSearch,
            sortField,
            sortOrder,
          },
        });


        setUsers(response.data || []);
        setTotal(response.pagination?.total || 0);
      } catch (error) {
        console.error('Error fetching users:', error);
      }
    };

    fetchUsers();
  }, [page, perPage, debouncedSearch, sortField, sortOrder]);


  const handleDeleteClick = (userId: string) => {
    setSelectedUserId(userId);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedUserId) return;

    setDeleting(true);
    try {
      await ApiHandler({
        method: 'DELETE',
        url: `/admin/users/${selectedUserId}/delete`,
      });

      setUsers((prev) => prev.filter((user) => user._id !== selectedUserId));
      setTotal((prev) => prev - 1);
      setDeleteModalOpen(false);
      toast.success('User deleted successfully');
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error('Failed to delete user');
    } finally {
      setDeleting(false);
      setSelectedUserId(null);
    }
  };

  const handleSort = (column: any, sortDirection: 'asc' | 'desc') => {
    setSortField(column.sortField || column.selector || 'createdAt');
    setSortOrder(sortDirection);
    setPage(1); // Reset to first page on new sort
  };


  const columns = [
    {
      name: 'Sr. No',
      cell: (_: User, index: number) => (page - 1) * perPage + index + 1,
      width: '60px',
    },
    {
      name: 'Name',
      selector: (row: User) => row.name,
      sortField: 'name',
      sortable: true,
      width: '100px',
    },

    {
      name: 'Email',
      selector: (row: User) => row.email || '-',
      sortField: 'name',
      sortable: true,
      width: '120px',
    },
    {
      name: 'Phone',
      selector: (row: User) => row.phoneNumber,
      width: '100px',
    },
    {
      name: 'Chat Count',
      selector: (row: User) => row.chatCount || 0,
      sortField: 'chatCount',
      sortable: true,
      // Remove sortFunction: use backend sorting now
      cell: (user: User) => (
        <span
          className="text-blue-500 hover:text-blue-700 cursor-pointer"
          onClick={() => navigate(`/admin/chats/${user._id}`)}
          title="View Chat"
        >
          {user.chatCount || 0}
        </span>
      ),
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
    },

    {
      name: "Today's Chat",
      selector: (row: User) => row.todayChatCount || 0,
      sortField: 'todayChatCount',
      sortable: true,
      width: '80px',
    },
    {
      name: 'Time Zone',
      selector: (row: User) => row.timezone?.name || 'UTC',
      width: '100px',
    },
    {
      name: 'Language',
      selector: (row: User) => row.language || '-',
      width: '80px',
    },
    {
      name: 'Created at',
      selector: (row: User) => new Date(row.createdAt).toLocaleDateString() || '-',
      sortField: 'name',
      sortable: true,
      width: '100px',
    },
    {
      name: 'Status',
      selector: (row: User) => row.status,
      width: '80px',
      cell: (row: User) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${row.status === 'active'
            ? 'bg-[#00FF0940] text-green-800'
            : row.status === 'inactive'
              ? 'bg-yellow-100 text-yellow-800'
              : 'bg-red-100 text-red-800'
            }`}
        >
          {row.status}
        </span>
      ),
    },
    {
      name: 'Actions',
      width: '120px',
      cell: (user: User) => (
        <div className="flex gap-2">
          <span
            className="text-blue-500 hover:text-blue-700 hover:underline cursor-pointer"
            onClick={() => navigate(paths.app.userDetails.getHref(user._id))}
            title="View Details"
          >
            <i className="fas fa-eye mr-1"></i>
          </span>
          <span
            className="text-[#00CA00] hover:text-green-700 hover:underline cursor-pointer"
            onClick={() => navigate(paths.app.editUser.getHref(user._id))}
            title="Edit User"
          >
            <i className="fas fa-edit mr-1"></i>
          </span>
          <span
            className="text-[#F60000] hover:text-red-700 hover:underline cursor-pointer"
            onClick={() => handleDeleteClick(user._id)}
            title="Delete User"
          >
            <i className="fas fa-trash mr-1"></i>
          </span>
        </div>
      ),
      ignoreRowClick: true,
    },
  ];

  return (
    <div className="rounded-xl bg-white shadow-sm p-4 w-full h-[82vh] flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Users</h2>
        <button
          className="px-4 py-2 text-white bg-blue-600 rounded hover:bg-blue-700"
          onClick={() => navigate('/admin/users/add-user')}
        >
          Add New User
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex items-center mb-4 relative">
        <input
          placeholder="Search by name, email or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-xs border rounded px-3 py-2 text-sm"
        />
        {search && (
          <span
            onClick={() => {
              setSearch('');
              setUsers([]);
              setPage(1);
            }}
            className="absolute ml-75 cursor-pointer text-gray-400 hover:text-gray-600"
            aria-label="Clear search"
          >
            <i className="fas fa-xmark text-base"></i>
          </span>
        )}
      </div>

      {/* Scrollable Table Area */}
      <div className="overflow-y-auto flex-1">
        <DataTable
          columns={columns}
          data={users}
          pagination
          paginationServer
          paginationTotalRows={total}
          paginationDefaultPage={page}
          onChangeRowsPerPage={(perPage) => {
            setPerPage(perPage);
            setPage(1);
          }}
          onChangePage={(newPage) => setPage(newPage)}
          onSort={handleSort}
          sortServer
          defaultSortFieldId={1}
          paginationComponent={() => <div className="hidden" />}
          striped
          highlightOnHover
          responsive
          noHeader
          persistTableHead
        />

      </div>

      {/* Fixed Footer */}
      <div className="mt-1">
        <div className="flex justify-between items-center text-sm text-gray-600">
          <div>
            Showing {(page - 1) * perPage + 1} to {Math.min(page * perPage, total)} of {total} users
          </div>

          <CustomPagination
            currentPage={page}
            rowCount={total}
            rowsPerPage={perPage}
            onChangePage={(newPage) => setPage(newPage)}
          />

          <div className="flex items-center gap-2">
            <span>Show</span>
            <select
              value={perPage}
              onChange={(e) => {
                setPerPage(Number(e.target.value));
                setPage(1);
              }}
              className="border rounded px-2 py-1"
            >
              {[5, 10, 20, 50].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <span>users</span>
          </div>
        </div>
      </div>

      {/* User Details Modal */}
      {/* <UserDetailsModal
        user={userDetailsModal.user}
        isOpen={userDetailsModal.isOpen}
        onClose={() => setUserDetailsModal({ isOpen: false, user: null })}
      /> */}

      {/* Confirmation Modal */}
      <ConfirmationModal
        open={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setSelectedUserId(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete User"
        description="Are you sure you want to delete this user? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        loading={deleting}
      />
    </div>
  );
};

export default UserTable;
