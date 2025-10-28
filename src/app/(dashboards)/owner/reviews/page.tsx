'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getOwnerReviews, replyToReview } from '@/services/owner.service';
import { PageHeader } from '@/components/shared/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form';
import { toast } from 'sonner';

const replySchema = z.object({
  reply: z.string().min(10, 'Reply must be at least 10 characters.').max(500),
});

export default function ReviewsPage() {
  const queryClient = useQueryClient();
  const { data: reviews, isLoading } = useQuery({
    queryKey: ['ownerReviews'],
    queryFn: getOwnerReviews,
  });

  const mutation = useMutation({
    mutationFn: replyToReview,
    onSuccess: () => {
      toast.success('Reply posted successfully!');
      queryClient.invalidateQueries({ queryKey: ['ownerReviews'] });
    },
    onError: (error) => {
      toast.error('Failed to post reply.', { description: error.message });
    },
  });

  const form = useForm<z.infer<typeof replySchema>>({
    resolver: zodResolver(replySchema),
  });

  const onReplySubmit =
    (reviewId: string) => (values: z.infer<typeof replySchema>) => {
      mutation.mutate({ reviewId, dto: values });
      form.reset({ reply: '' });
    };

  if (isLoading) return <Skeleton className="h-96 w-full" />;

  return (
    <div>
      <PageHeader
        title="Guest Reviews"
        description="Manage and reply to reviews for your properties."
      />
      <div className="space-y-6">
        {Array.isArray(reviews) && reviews.length > 0 ? (
          reviews.map((review) => (
            <Card key={review.id}>
              <CardHeader className="flex flex-row items-start gap-4">
                <Avatar>
                  <AvatarFallback>
                    {review.user?.firstName?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle>{review.user?.firstName || 'Guest'}</CardTitle>
                  <CardDescription>
                    {new Date(review.createdAt).toLocaleDateString()}
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <p className="italic"> {review.comment}</p>
                {/* Here you would display the detailed ratings from review.ratings */}
              </CardContent>
              <CardFooter className="flex flex-col items-start gap-4">
                {review.reply ? (
                  <div className="w-full rounded-md bg-slate-100 p-4 dark:bg-slate-800">
                    <p className="text-sm font-bold">Your Reply:</p>
                    <p className="text-muted-foreground text-sm">
                      {review.reply}
                    </p>
                  </div>
                ) : (
                  <Form {...form}>
                    <form
                      onSubmit={form.handleSubmit(onReplySubmit(review.id))}
                      className="w-full space-y-2"
                    >
                      <FormField
                        control={form.control}
                        name="reply"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Textarea
                                placeholder="Write your reply..."
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button
                        size="sm"
                        type="submit"
                        disabled={mutation.isPending}
                      >
                        Post Reply
                      </Button>
                    </form>
                  </Form>
                )}
              </CardFooter>
            </Card>
          ))
        ) : (
          <p>No reviews yet.</p>
        )}
      </div>
    </div>
  );
}
